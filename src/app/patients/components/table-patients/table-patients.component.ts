import { Component, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { FilterPatient } from '../../interfaces/filter-patient.interface';
import { PaginationComponentComponent } from "../../../shared/components/pagination-component/pagination-component.component";
import { RouterLink } from '@angular/router';
import TextUtils from '../../../shared/utils/text-utils';
import { UiAvatarComponent } from '../../../shared/components/ui/avatar/avatar.component';
import { UiStatusBadgeComponent } from '../../../shared/components/ui/status-badge/status-badge.component';
import { UiFabComponent } from '../../../shared/components/ui/fab/fab.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-table-patients',
  imports: [PaginationComponentComponent, RouterLink, UiAvatarComponent, UiStatusBadgeComponent, UiFabComponent],
  templateUrl: './table-patients.component.html',
})
export default class TablePatientsComponent {

  searchInput = output<string>()
  patients = input.required()
  columnsPatients = input.required()
  adminMode = input<boolean>(false)

  getInitials = TextUtils.getInitials;

  sorted = signal<FilterPatient[]>(["Nombre: ascendente", "Nombre: descendente", "Fecha de nacimiento: ascendente", "Fecha de nacimiento: descendente"])

  filter = output<string>()
  createPatient = output<void>()
  onChange(value: Event) {
    const val = (value.target as HTMLInputElement).value
    this.filter.emit(val)
  }

  quantityPages = input.required<number>()

  currentPage = input.required<number>()
}
