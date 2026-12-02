import { Component, inject, signal, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ArDataService } from '../../../core/services/ar-data.service';
import { BankAccount } from '../../../core/models/ar.models';
import { ConfirmDialogComponent, DeleteModalState } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-bank-accounts',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-column gap-3">
      <div class="dashboard-header-row">
        <div>
          <h1 class="page-title">Rekening Bank Penerima &amp; Kas Hotel</h1>
          <p class="page-subtitle">Daftar rekening bank resmi penerima pembayaran invoice dan deposit pelanggan.</p>
        </div>
        <button type="button" class="v3-btn-primary" [disabled]="!isAdmin" (click)="openNewBankAccountModal()">
          <i class="bi bi-plus-circle-fill"></i>
          <span>+ Tambah Rekening</span>
        </button>
      </div>

      <div class="v3-card">
        <div class="v3-table-container">
          <table class="v3-table">
            <thead>
              <tr>
                <th>Bank</th>
                <th>No. Rekening</th>
                <th>Atas Nama</th>
                <th class="text-end">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let bank of arService.bankAccounts()">
                <td class="fw-semibold text-dark">{{ bank.bankName }}</td>
                <td class="v3-mono fw-bold fs-6">{{ bank.accountNumber }}</td>
                <td>{{ bank.accountHolder }}</td>
                <td class="text-end">
                  <div class="d-inline-flex gap-1">
                    <button type="button" class="btn btn-sm btn-outline-primary py-1 px-2" style="font-size: 0.75rem;"
                      [disabled]="!isAdmin" (click)="openEditBankAccountModal(bank)"
                      [attr.aria-label]="'Ubah data rekening ' + bank.bankName + ' ' + bank.accountNumber">
                      Ubah
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-danger py-1 px-2" style="font-size: 0.75rem;"
                      [disabled]="!isAdmin" (click)="requestDeleteBankAccount(bank)"
                      [attr.aria-label]="'Hapus rekening ' + bank.bankName + ' ' + bank.accountNumber">
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Bank Account -->
    <div class="v3-modal-backdrop" *ngIf="showBankAccountModal()" (click)="onBackdropClick($event)">
      <div class="v3-modal" role="dialog" aria-modal="true" aria-labelledby="bank-account-modal-title">
        <div class="v3-modal-header">
          <h4 id="bank-account-modal-title" class="fw-bold mb-0 fs-5">
            {{ editingBankId() ? 'Ubah Data Rekening Bank' : 'Tambah Rekening Bank Hotel' }}
          </h4>
          <button type="button" class="btn-close" (click)="showBankAccountModal.set(false)" aria-label="Tutup dialog rekening bank"></button>
        </div>
        <div class="v3-modal-body">
          <div class="row g-3">
            <div class="col-12">
              <label for="bank-form-name" class="form-label small fw-semibold">Nama Bank Penerima <span class="text-danger">*</span></label>
              <input id="bank-form-name" type="text" class="form-control form-control-sm" placeholder="Contoh: Bank Central Asia (BCA)"
                [ngModel]="formBankName()" (ngModelChange)="formBankName.set($event)">
            </div>
            <div class="col-12">
              <label for="bank-form-num" class="form-label small fw-semibold">Nomor Rekening Bank <span class="text-danger">*</span></label>
              <input id="bank-form-num" type="text" class="form-control form-control-sm v3-mono" placeholder="Contoh: 802-099-1234"
                [ngModel]="formAccountNumber()" (ngModelChange)="formAccountNumber.set($event)">
            </div>
            <div class="col-12">
              <label for="bank-form-holder" class="form-label small fw-semibold">Nama Pemilik Rekening <span class="text-danger">*</span></label>
              <input id="bank-form-holder" type="text" class="form-control form-control-sm" placeholder="Contoh: PT Galesong Pratama"
                [ngModel]="formAccountHolder()" (ngModelChange)="formAccountHolder.set($event)">
            </div>
          </div>
        </div>
        <div class="v3-modal-footer">
          <button type="button" class="v3-btn-secondary" (click)="showBankAccountModal.set(false)">Batal</button>
          <button type="button" class="v3-btn-primary" [disabled]="!formBankName().trim() || !formAccountNumber().trim()"
            (click)="submitBankAccountForm()">
            Simpan Rekening Bank
          </button>
        </div>
      </div>
    </div>

    <!-- Confirm Delete Modal -->
    <app-confirm-dialog
      [isOpen]="showDeleteModal()"
      [state]="deleteState()"
      (close)="showDeleteModal.set(false)"
      (confirm)="executeDelete($event)">
    </app-confirm-dialog>
  `
})
export class BankAccountsComponent {
  private readonly elementRef = inject(ElementRef);
  readonly arService = inject(ArDataService);

  showBankAccountModal = signal<boolean>(false);
  editingBankId = signal<string | null>(null);
  formBankName = signal<string>('');
  formAccountNumber = signal<string>('');
  formAccountHolder = signal<string>('');

  showDeleteModal = signal<boolean>(false);
  deleteState = signal<DeleteModalState | null>(null);

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.showBankAccountModal()) {
      this.showBankAccountModal.set(false);
    }
  }

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if (!this.showBankAccountModal() || event.key !== 'Tab') return;
    const focusable = this.elementRef.nativeElement.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0] as HTMLElement;
    const last = focusable[focusable.length - 1] as HTMLElement;

    if (event.shiftKey && document.activeElement === first) {
      last.focus();
      event.preventDefault();
    } else if (!event.shiftKey && document.activeElement === last) {
      first.focus();
      event.preventDefault();
    }
  }

  onBackdropClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('v3-modal-backdrop')) {
      this.showBankAccountModal.set(false);
    }
  }

  get isAdmin(): boolean {
    return this.arService.currentUser().role === 'Admin';
  }

  openNewBankAccountModal() {
    this.editingBankId.set(null);
    this.formBankName.set('');
    this.formAccountNumber.set('');
    this.formAccountHolder.set('PT Galesong Pratama');
    this.showBankAccountModal.set(true);
  }

  openEditBankAccountModal(bank: BankAccount) {
    this.editingBankId.set(bank.id);
    this.formBankName.set(bank.bankName);
    this.formAccountNumber.set(bank.accountNumber);
    this.formAccountHolder.set(bank.accountHolder);
    this.showBankAccountModal.set(true);
  }

  submitBankAccountForm() {
    if (!this.formBankName().trim() || !this.formAccountNumber().trim()) return;

    const payload = {
      bankName: this.formBankName().trim(),
      accountNumber: this.formAccountNumber().trim(),
      accountHolder: this.formAccountHolder().trim()
    };

    const id = this.editingBankId();
    if (id) {
      this.arService.updateBankAccount(id, payload);
    } else {
      this.arService.createBankAccount(payload);
    }

    this.showBankAccountModal.set(false);
  }

  requestDeleteBankAccount(bank: BankAccount) {
    const usedInPayment = this.arService.payments().some(p => p.bankAccountId === bank.id);
    this.deleteState.set({
      type: 'bank_account',
      id: bank.id,
      title: 'Hapus Rekening Bank',
      name: `${bank.bankName} - ${bank.accountNumber}`,
      message: 'Apakah Anda yakin ingin menghapus rekening bank ini dari master data?',
      canDelete: !usedInPayment,
      blockedReason: usedInPayment ? 'Rekening bank ini telah digunakan pada transaksi pembayaran dan tidak dapat dihapus.' : undefined
    });
    this.showDeleteModal.set(true);
  }

  executeDelete(state: DeleteModalState) {
    this.arService.deleteBankAccount(state.id);
    this.showDeleteModal.set(false);
  }
}
