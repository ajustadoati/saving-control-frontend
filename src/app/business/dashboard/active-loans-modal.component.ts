import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { A11yModule } from '@angular/cdk/a11y';
import { Loan } from '../interfaces/loan';
import { ActiveLoanGroup, groupActiveLoans, LoanCategory, LOAN_CATEGORY_LABELS } from './active-loans';

@Component({
  selector: 'app-active-loans-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, A11yModule],
  templateUrl: './active-loans-modal.component.html',
  styleUrl: './active-loans-modal.component.css',
})
export class ActiveLoansModalComponent implements OnChanges {
  @Input({ required: true }) loans: readonly Loan[] = [];
  @Input({ required: true }) category: LoanCategory = 'P1';
  @Input() totalBalance = 0;
  @Output() closed = new EventEmitter<void>();
  query = '';
  groups: ActiveLoanGroup[] = [];
  loanCount = 0;
  filteredBalance = 0;
  get title(): string { return LOAN_CATEGORY_LABELS[this.category]; }

  ngOnChanges(): void { this.filter(); }
  filter(): void {
    this.groups = groupActiveLoans(this.loans, this.category, this.query);
    this.loanCount = this.groups.reduce((sum, group) => sum + group.loans.length, 0);
    this.filteredBalance = this.groups.reduce((sum, group) => sum + group.balanceCents, 0) / 100;
  }
  @HostListener('document:keydown.escape', ['$event'])
  escape(event: KeyboardEvent): void { event.preventDefault(); this.closed.emit(); }
}
