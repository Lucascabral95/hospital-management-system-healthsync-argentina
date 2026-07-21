import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'search-table-component',
  imports: [],
  templateUrl: './search-table-component.component.html',
})
export default class SearchTableComponentComponent {
  searchInput = output<string>();
  sortOrder = input.required()
  filter = output<string>()
}
