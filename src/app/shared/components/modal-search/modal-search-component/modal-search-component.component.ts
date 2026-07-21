import { Component, inject, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, switchMap, catchError, of, tap } from 'rxjs';
import { PatientsService } from '../../../../patients/service/patients-service.service';
import { RouterLink } from '@angular/router';
import { GetPatientForNameLastNameDto } from '../../../../patients/interfaces/search-patients/get-patient-for-name-last-name.interface';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'modal-search-component',
  imports: [RouterLink],
  templateUrl: './modal-search-component.component.html',
})
export default class ModalSearchComponentComponent {
  servicePatient = inject(PatientsService)
  searchPatients = signal<string>('')
  loadingArray = signal<boolean>(false)
  searchError = signal<boolean>(false)

  private search$ = toObservable(this.searchPatients).pipe(
    debounceTime(300),
    distinctUntilChanged(),
    switchMap(query => {
      this.searchError.set(false)

      if (!query) {
        this.loadingArray.set(false)
        return of([])
      }

      this.loadingArray.set(true)

      return this.servicePatient.searchPatientsByNameOrLastName(query).pipe(
        catchError(() => {
          this.searchError.set(true)
          return of([])
        }),
      )
    }),
    tap(() => this.loadingArray.set(false)),
  )

  arrayPatients = toSignal(this.search$, { initialValue: [] as GetPatientForNameLastNameDto[] })

  onSearch(value: string) {
    this.searchPatients.set(value)
  }

  searchModal = output<boolean>()

  closeModal(value: boolean) {
    this.searchModal.emit(value)
  }
}
