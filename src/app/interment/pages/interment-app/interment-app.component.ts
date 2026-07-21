import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { ServiceIntermnentService } from '../../service/service-intermnent.service';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, tap, throwError } from 'rxjs';
import { Data, GetInterments } from '../../interfaces/interments.interface';
import { HttpErrorResponse } from '@angular/common/http';
import { ExceptionError } from '../../../shared/interfaces/exception-error.interface';
import ErrorRequestComponentComponent from "../../../shared/components/errors/error-request-component/error-request-component.component";
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastComponentComponent } from "../../../shared/components/errors/toast-component/toast-component.component";
import { PatientsService } from '../../../patients/service/patients-service.service';
import { SelectPatientsDto } from '../../interfaces/select-patients.interface';
import { ServiceDoctor } from '../../../doctors/service/service-doctor.service';
import { GetDoctorsSelectDto } from '../../../doctors/interfaces/medical-records/select-doctors.interface';
import { Category, CreateIntermentDto } from '../../interfaces/create-interment.interface';
import { Status } from '../../interfaces/update-interment.interface';
import TextUtils from '../../../shared/utils/text-utils';
import { UiAvatarComponent } from '../../../shared/components/ui/avatar/avatar.component';
import { UiStatusBadgeComponent, BadgeStatus } from '../../../shared/components/ui/status-badge/status-badge.component';
import { UiListRowComponent } from '../../../shared/components/ui/list-row/list-row.component';
import { UiFilterChipsComponent, FilterChipOption } from '../../../shared/components/ui/filter-chips/filter-chips.component';
import { UiSheetModalComponent } from '../../../shared/components/ui/sheet-modal/sheet-modal.component';

const STATUS_MAP: Record<string, { badge: BadgeStatus; label: string }> = {
  PENDING: { badge: 'pending', label: 'En espera' },
  IN_PROGRESS: { badge: 'in-progress', label: 'En curso' },
  COMPLETED: { badge: 'completed', label: 'Finalizado' },
};

const CATEGORY_LABELS: Record<string, string> = {
  ADMISSION: 'Admisión',
  SECONDARY: 'Secundario',
  COMPLICATION: 'Complicación',
  COMORBIDITY: 'Comorbilidad',
  DISCHARGE: 'Alta',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-interment-app',
  imports: [
    RouterLink,
    ErrorRequestComponentComponent,
    DatePipe,
    ReactiveFormsModule,
    ToastComponentComponent,
    UiAvatarComponent,
    UiStatusBadgeComponent,
    UiListRowComponent,
    UiFilterChipsComponent,
    UiSheetModalComponent,
  ],
  templateUrl: './interment-app.component.html',
})
export default class IntermentAppComponent {
  serviceInterment = inject(ServiceIntermnentService)
  servicePatients = inject(PatientsService)
  serviceDoctor = inject(ServiceDoctor)
  errorsInterments = signal<ExceptionError>({
    status: 0,
    message: ''
  })

  filterStatus = this.serviceInterment.filterStatus

  totalPages = signal<number>(0)
  currentPage = signal<number>(1)

  quantityPages = computed(() => {
    return Array.from({ length: this.totalPages() }, (_, index) => index + 1);
  })

  // page/sortedBy/order are the only params the backend actually needs; filter/search
  // are applied client-side below so they must NOT be part of the resource request
  // (that would trigger a redundant network fetch on every filter/search change).
  intermentsArray = rxResource({
    request: () => ({
      page: this.page(),
      sortedBy: this.sortedBy(),
      order: this.order(),
    }),
    loader: ({ request }) =>
      this.serviceInterment.getInterments(
        request.page,
        request.sortedBy,
        request.order,
      ).pipe(
        tap((res: GetInterments) => {
          this.totalPages.set(Number(res.totalPages));
          this.currentPage.set(res.page);
        }),
        map((res: GetInterments) => res.data),
        catchError((error: HttpErrorResponse) => {
          this.errorsInterments.set({
            status: error?.status || 500,
            message: "No se encontraron los pacientes internados",
          });
          return throwError(() => error);
        })
      )
  });

  intermentArraySignal = computed<GetInterments['data']>(() => {
    const data = this.intermentsArray.value() ?? [];
    const filter = this.onChangeFilter();
    const search = this.searchInput().toLocaleLowerCase();

    const byStatus = filter === 'Todos' ? data : data.filter(interment => interment.status === filter);

    if (!search) return byStatus;

    return byStatus.filter(i =>
      i.patient.last_name.toLocaleLowerCase().includes(search) ||
      i.patient.name.toLocaleLowerCase().includes(search)
    );
  })

  onChangeFilter = signal<string>('Todos')

  filterOptions: FilterChipOption[] = [
    { label: 'Todos', value: 'Todos' },
    { label: 'En espera', value: 'PENDING' },
    { label: 'En curso', value: 'IN_PROGRESS' },
    { label: 'Finalizado', value: 'COMPLETED' },
  ];

  getInitials = TextUtils.getInitials;

  getBadgeStatus(status: string): BadgeStatus {
    return STATUS_MAP[status]?.badge ?? 'neutral';
  }

  getBadgeLabel(status: string): string {
    return STATUS_MAP[status]?.label ?? status;
  }

  getCategoryLabel(category: string | undefined): string {
    return category ? CATEGORY_LABELS[category] ?? category : 'Alta';
  }

  router = inject(Router)
  route = inject(ActivatedRoute)

  page = toSignal<number>(this.route.queryParamMap.pipe(map(params => Number(params.get('page')) || 1)))
  sortedBy = toSignal<string>(this.route.queryParamMap.pipe(map(params => params.get('orderBy') || 'createdAt')))
  order = toSignal<string>(this.route.queryParamMap.pipe(map(params => params.get('order') || 'desc')))

  goToPage(newPage: number) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page: newPage, sortedBy: this.sortedBy(), order: this.order() },
    });
  }

  searchInput = signal<string>('')

  // --------
  fb = inject(FormBuilder)
  closeModal = signal<boolean>(false)
  toastStatusCode = signal<{ message: string, codeStatus: number }>({ message: '', codeStatus: 0 })
  patients = signal<SelectPatientsDto[] | null>(null)
  doctors = signal<GetDoctorsSelectDto[] | null>(null)

  constructor() {
    this.servicePatients.getPatientsWithSelect().subscribe({
      next: (res) => {
        this.patients.set(res)
      }
    })

    this.serviceDoctor.getDoctorsWithSelect().subscribe({
      next: (res) => {
        this.doctors.set(res)
      }
    })
  }

  private generateIntermentCode(): string {
    const random = Math.random().toString(36).slice(2, 8).toUpperCase();
    return `INT-${random}`;
  }

  myForm = this.fb.group({
    patientId: ['', Validators.required],
    doctorId: ['', Validators.required],
    status: ['', Validators.required],
    code: [{ value: this.generateIntermentCode(), disabled: true }],
    category: ['', Validators.required],
    description: ['', Validators.required],
  })

  addIntermentSubmit() {
    if (this.myForm.valid) {
      const createIntermentDto: CreateIntermentDto = {
        doctorId: Number(this.myForm.get('doctorId')?.value),
        patientId: Number(this.myForm.get('patientId')?.value),
        status: this.myForm.get('status')?.value as Status,
        diagnosis: [{
          code: this.myForm.get('code')?.value as string,
          description: this.myForm.get('description')?.value as string,
          category: this.myForm.get('category')?.value as Category,
        }],
      };

      this.serviceInterment.createInterment(createIntermentDto).subscribe({
        next: () => {
          this.toastStatusCode.set({ message: 'Internación creada', codeStatus: 200 });
          this.myForm.reset();
          this.myForm.get('code')?.setValue(this.generateIntermentCode());
          this.closeModal.set(false);
          setTimeout(() => this.toastStatusCode.set({ message: '', codeStatus: 0 }), 2000);
          this.intermentsArray.reload();
        },
        error: ({ message, status }) => {
          this.toastStatusCode.set({ message, codeStatus: status });
          setTimeout(() => this.toastStatusCode.set({ message: '', codeStatus: 0 }), 3000);
        }
      });

    } else {
      this.myForm.markAllAsTouched();
    }
  }
}
