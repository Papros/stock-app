import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { InputNumberModule } from 'primeng/inputnumber';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-add-stock-dialog',
  imports: [InputTextModule, ButtonModule, InputNumberModule, ReactiveFormsModule],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './add-stock-dialog.component.html',
  styleUrl: './add-stock-dialog.component.scss',
})
export class AddStockDialog {
  @Output()
  submit = new EventEmitter<{ name: string; shares: number }>();

  @Output()
  cancel = new EventEmitter<void>();

  form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    shares: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)],
    }),
  });

  onSave() {
    if (this.form.valid) {
      const { name, shares } = this.form.getRawValue();
      this.submit.emit({ name, shares });
    }
  }

  onCancel() {
    this.form.reset();
    this.cancel.emit();
  }
}
