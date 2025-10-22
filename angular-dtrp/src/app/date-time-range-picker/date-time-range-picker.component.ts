import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, computed } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { Subscription } from 'rxjs';

export interface DateTimeRangeValue {
  start: Date | null;
  end: Date | null;
}

@Component({
  selector: 'app-date-time-range-picker',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
  ],
  templateUrl: './date-time-range-picker.component.html',
  styleUrl: './date-time-range-picker.component.scss',
})
export class DateTimeRangePickerComponent implements OnInit, OnDestroy {
  @Input() initialStart: Date | null = null;
  @Input() initialEnd: Date | null = null;

  @Output() rangeChange = new EventEmitter<DateTimeRangeValue>();

  protected dateGroup: FormGroup<{
    startDate: FormControl<Date | null>;
    endDate: FormControl<Date | null>;
  }>;

  protected startTime = '00:00';
  protected endTime = '23:59';

  private sub?: Subscription;

  constructor(private readonly formBuilder: FormBuilder) {
    this.dateGroup = this.formBuilder.group({
      startDate: new FormControl<Date | null>(null),
      endDate: new FormControl<Date | null>(null),
    });
  }

  ngOnInit(): void {
    if (this.initialStart) {
      this.dateGroup.controls.startDate.setValue(this.initialStart);
      this.startTime = this.formatTimeFromDate(this.initialStart);
    }
    if (this.initialEnd) {
      this.dateGroup.controls.endDate.setValue(this.initialEnd);
      this.endTime = this.formatTimeFromDate(this.initialEnd);
    }

    this.sub = this.dateGroup.valueChanges.subscribe(() => this.emitValue());
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  onStartTimeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.startTime = input.value || '00:00';
    this.emitValue();
  }

  onEndTimeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.endTime = input.value || '23:59';
    this.emitValue();
  }

  clear(): void {
    this.dateGroup.reset();
    this.startTime = '00:00';
    this.endTime = '23:59';
    this.rangeChange.emit({ start: null, end: null });
  }

  emitValue(): void {
    const startDate = this.combineDateAndTime(this.dateGroup.value.startDate ?? null, this.startTime);
    const endDate = this.combineDateAndTime(this.dateGroup.value.endDate ?? null, this.endTime);

    if (startDate && endDate && endDate < startDate) {
      // If end is before start, don't emit invalid range
      this.rangeChange.emit({ start: startDate, end: startDate });
      return;
    }

    this.rangeChange.emit({ start: startDate, end: endDate });
  }

  private combineDateAndTime(date: Date | null, time: string): Date | null {
    if (!date) return null;
    const [hh, mm] = (time || '00:00').split(':').map((v) => parseInt(v, 10));
    const combined = new Date(date);
    combined.setHours(Number.isFinite(hh) ? hh : 0, Number.isFinite(mm) ? mm : 0, 0, 0);
    return combined;
  }

  private formatTimeFromDate(d: Date): string {
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }
}
