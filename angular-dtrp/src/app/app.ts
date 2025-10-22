import { Component, signal } from '@angular/core';
import { DateTimeRangePickerComponent, DateTimeRangeValue } from './date-time-range-picker/date-time-range-picker.component';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-root',
  imports: [DateTimeRangePickerComponent, MatCardModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('angular-dtrp');
  protected readonly selected = signal<DateTimeRangeValue>({ start: null, end: null });

  onRangeChange(value: DateTimeRangeValue) {
    this.selected.set(value);
  }
}
