import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-add-stock-dialog',
  imports: [],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './add-stock-dialog.component.html',
  styleUrl: './add-stock-dialog.component.scss',
})
export class AddStockDialogTable {}
