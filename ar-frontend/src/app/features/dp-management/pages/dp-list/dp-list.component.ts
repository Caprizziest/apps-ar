import { Component, inject, signal, computed, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ArDataService } from '../../../../core/services/ar-data.service';
import { RupiahPipe } from '../../../../shared/pipes/rupiah.pipe';

@Component({
  selector: 'app-dp-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RupiahPipe],
  template: `
    <div class="d-flex flex-column gap-3">
      <!-- Header (POS Style) -->
      <div class="dashboard-header-row">
        <div>
          <h1 class="page-title">Pengelolaan Saldo Uang Muka (DP)</h1>
          <p class="page-subtitle">
            Pencatatan deposit reservasi kamar/banquet dan buku pembantu uang muka per pelanggan.
          </p>
        </div>
        <div class="d-flex align-items-center gap-2">
          <button type="button" class="v3-btn-secondary" [disabled]="isViewer" (click)="openApplyDpModal()">
            <i class="bi bi-arrow-left-right"></i>
            <span>Alokasikan Potongan DP</span>
          </button>
          <button type="button" class="v3-btn-primary" [disabled]="isViewer" (click)="openRecordDpModal()">
            <i class="bi bi-plus-circle-fill"></i>
            <span>+ Catat Setoran DP Baru</span>
          </button>
        </div>
      </div>

      <!-- 3 Summary Containers (/guest-folio Style) -->
      <div class="folio-summary-cards">
        <div class="folio-s-card card-distribution">
          <div class="s-card-top">
            <span>Total Saldo DP Mengendap</span>
            <div class="icon-box"><i class="bi bi-piggy-bank-fill"></i></div>
          </div>
          <div class="s-card-value">
            <h2 class="v3-mono">{{ customerTotalAvailableDp() | rupiah }}</h2>
          </div>
          <div class="s-card-footer">
            <div class="s-meta-item">
              <i class="bi bi-check2-circle text-success"></i>
              <span>Tersedia untuk pemotongan tagihan invoice</span>
            </div>
          </div>
        </div>

        <div class="folio-s-card card-emerald">
          <div class="s-card-top">
            <span>Total Setoran DP Diterima</span>
            <div class="icon-box"><i class="bi bi-arrow-down-circle-fill"></i></div>
          </div>
          <div class="s-card-value">
            <h2 class="v3-mono text-success">{{ totalDpDeposits() | rupiah }}</h2>
          </div>
          <div class="s-card-footer">
            <div class="s-meta-item">
              <i class="bi bi-cash-coin"></i>
              <span>Akumulasi setoran advance payment</span>
            </div>
          </div>
        </div>

        <div class="folio-s-card card-blue">
          <div class="s-card-top">
            <span>Total DP Terpakai / Dipotong</span>
            <div class="icon-box"><i class="bi bi-arrow-up-circle-fill"></i></div>
          </div>
          <div class="s-card-value">
            <h2 class="v3-mono text-primary">{{ totalDpDeductions() | rupiah }}</h2>
          </div>
          <div class="s-card-footer">
            <div class="s-meta-item">
              <i class="bi bi-receipt"></i>
              <span>Telah dipotongkan pada invoice terbit</span>
            </div>
          </div>
        </div>
      </div>

      <!-- VIEW A: List of Customers with DP Balances -->
      <div *ngIf="!selectedDpCustomerId()" class="v3-card p-3">
        <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mb-3">
          <div class="fw-bold text-dark fs-6">Daftar Saldo Uang Muka per Pelanggan</div>
          <div style="min-width: 260px;">
            <input type="text" class="form-control form-control-sm"
              placeholder="Cari pelanggan berdasarkan nama atau kode..."
              [ngModel]="dpSearchQuery()"
              (ngModelChange)="dpSearchQuery.set($event)">
          </div>
        </div>

        <div class="v3-table-container">
          <table class="v3-table mb-0 align-middle">
            <thead>
              <tr>
                <th style="width: 24%;">Pelanggan</th>
                <th style="width: 18%;">Kontak & Telp</th>
                <th style="width: 16%; text-align: right;">Saldo DP Aktif</th>
                <th style="width: 14%; text-align: right;">Total Setor DP</th>
                <th style="width: 14%; text-align: right;">Total Dipotong</th>
                <th style="width: 14%; text-align: center;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of customerDpSummaries()">
                <td>
                  <div class="fw-bold text-dark cursor-pointer text-primary-hover" (click)="selectCustomerDp(item.customer.id)">
                    {{ item.customer.name }}
                  </div>
                  <div class="v3-mono text-muted small">{{ item.customer.code }}</div>
                </td>
                <td>
                  <div class="text-secondary small">{{ item.customer.contactPerson }}</div>
                  <div class="v3-mono text-muted small" style="font-size: 0.72rem;">{{ item.customer.phone }}</div>
                </td>
                <td class="text-end v3-mono fw-bold fs-6" [class.text-success]="item.dpBalance > 0" [class.text-muted]="item.dpBalance <= 0">
                  {{ item.dpBalance | rupiah }}
                </td>
                <td class="text-end v3-mono text-success small">
                  {{ item.totalDeposits > 0 ? (item.totalDeposits | rupiah) : '-' }}
                </td>
                <td class="text-end v3-mono text-primary small">
                  {{ item.totalDeductions > 0 ? (item.totalDeductions | rupiah) : '-' }}
                </td>
                <td class="text-center">
                  <div class="d-flex justify-content-center gap-1">
                    <button type="button" class="btn btn-sm btn-outline-primary py-0.5 px-2" style="font-size: 0.72rem;"
                      (click)="selectCustomerDp(item.customer.id)" title="Lihat Buku Pembantu DP Pelanggan Ini">
                      Buku DP &rarr;
                    </button>
                    <button type="button" class="btn btn-sm btn-outline-success py-0.5 px-2" style="font-size: 0.72rem;"
                      [disabled]="isViewer" (click)="openRecordDpModal(item.customer.id)" title="Tambah Setoran DP">
                      + Setor
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="customerDpSummaries().length === 0">
                <td colspan="6" class="text-center py-4 text-muted">
                  Tidak ditemukan data pelanggan sesuai pencarian.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- VIEW B: Customer Specific Buku Pembantu DP Ledger -->
      <div *ngIf="selectedDpCustomerId() && selectedCustomerDpDetails() as det" class="v3-card p-3">
        <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3 border-bottom pb-3">
          <div>
            <button type="button" class="btn btn-sm btn-link text-decoration-none p-0 mb-1.5" (click)="selectCustomerDp(null)">
              &larr; Kembali ke Daftar Semua Pelanggan
            </button>
            <h3 class="h6 fw-bold text-dark mb-0">
              Buku Pembantu DP: <span class="text-primary">{{ det.customer.name }}</span>
              <span class="text-muted small fw-normal ms-1">[{{ det.customer.code }}]</span>
            </h3>
          </div>
          <div class="d-flex align-items-center gap-3">
            <div class="text-end">
              <span class="text-muted small d-block">Saldo DP Aktif:</span>
              <strong class="v3-mono fs-5 text-success">{{ (det.customer.dpBalance || 0) | rupiah }}</strong>
            </div>
            <div class="d-flex gap-1.5">
              <button type="button" class="btn btn-sm btn-outline-success" [disabled]="isViewer" (click)="openRecordDpModal(det.customer.id)">
                + Setor DP
              </button>
              <button type="button" class="btn btn-sm btn-outline-secondary" [disabled]="isViewer || !det.customer.dpBalance || det.customer.dpBalance <= 0"
                (click)="openApplyDpModal(det.customer.id)">
                Potong ke Invoice
              </button>
            </div>
          </div>
        </div>

        <div class="v3-table-container">
          <table class="v3-table mb-0 align-middle">
            <thead>
              <tr>
                <th style="width: 14%;">Tanggal</th>
                <th style="width: 16%;">Jenis Mutasi</th>
                <th style="width: 16%; text-align: right;">Nominal Mutasi</th>
                <th style="width: 16%; text-align: right;">Saldo Setelahnya</th>
                <th style="width: 38%;">Referensi & Catatan</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of det.transactions">
                <td class="v3-mono text-muted small">{{ t.date }}</td>
                <td>
                  <span class="fw-semibold small" [ngClass]="t.type === 'deposit' ? 'text-success' : 'text-primary'">
                    {{ t.type === 'deposit' ? '+ Setoran DP' : '- Potong Invoice' }}
                  </span>
                </td>
                <td class="text-end v3-mono fw-bold" [ngClass]="t.type === 'deposit' ? 'text-success' : 'text-primary'">
                  {{ t.type === 'deposit' ? '+' : '-' }} {{ t.amount | rupiah }}
                </td>
                <td class="text-end v3-mono fw-semibold text-dark">
                  {{ t.balanceAfter | rupiah }}
                </td>
                <td class="small">
                  <span class="v3-mono fw-semibold text-primary" *ngIf="t.invoiceNumber">{{ t.invoiceNumber }} &bull; </span>
                  <span class="text-secondary">{{ t.notes }}</span>
                </td>
              </tr>
              <tr *ngIf="det.transactions.length === 0">
                <td colspan="5" class="text-center py-4 text-muted">
                  Belum ada riwayat mutasi uang muka untuk pelanggan ini.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Catat Setoran DP -->
    <div class="v3-modal-backdrop" *ngIf="showRecordDpModal()" (click)="onBackdropClick($event, 'record')">
      <div class="v3-modal" role="dialog" aria-modal="true" aria-labelledby="dp-record-modal-title">
        <div class="v3-modal-header">
          <h4 id="dp-record-modal-title" class="fw-bold fs-5 text-dark m-0">Penerimaan Uang Muka (DP)</h4>
          <button type="button" class="btn-close" (click)="showRecordDpModal.set(false)" aria-label="Tutup dialog setoran DP"></button>
        </div>
        <div class="v3-modal-body">
          <div class="mb-3">
            <label for="dp-rec-cust" class="form-label small fw-semibold">Pelanggan <span class="text-danger">*</span></label>
            <select id="dp-rec-cust" class="form-select" [ngModel]="dpRecordCustomerId()" (ngModelChange)="dpRecordCustomerId.set($event)">
              <option *ngFor="let c of arService.customers()" [value]="c.id">
                {{ c.name }} (Saldo DP: {{ (c.dpBalance || 0) | rupiah }})
              </option>
            </select>
          </div>
          <div class="mb-3">
            <label for="dp-rec-amount" class="form-label small fw-semibold">Nominal Uang Muka <span class="text-danger">*</span></label>
            <input id="dp-rec-amount" type="number" class="form-control v3-mono fs-5 fw-bold" [ngModel]="dpRecordAmount()" (ngModelChange)="dpRecordAmount.set(+$event)">
          </div>
          <div class="row g-2 mb-3">
            <div class="col-6">
              <label for="dp-rec-method" class="form-label small fw-semibold">Metode Pembayaran</label>
              <select id="dp-rec-method" class="form-select" [ngModel]="dpRecordMethod()" (ngModelChange)="dpRecordMethod.set($event)">
                <option value="bank_transfer">Transfer Bank</option>
                <option value="cash">Tunai</option>
                <option value="credit_card">Kartu Kredit</option>
              </select>
            </div>
            <div class="col-6">
              <label for="dp-rec-channel" class="form-label small fw-semibold">Bank / Channel</label>
              <input id="dp-rec-channel" type="text" class="form-control" [ngModel]="dpRecordChannel()" (ngModelChange)="dpRecordChannel.set($event)" placeholder="BCA / Mandiri / Kasir">
            </div>
          </div>
          <div class="mb-3">
            <label for="dp-rec-ref" class="form-label small fw-semibold">No. Referensi</label>
            <input id="dp-rec-ref" type="text" class="form-control v3-mono" [ngModel]="dpRecordRef()" (ngModelChange)="dpRecordRef.set($event)" placeholder="Contoh: TRF-DP-883921">
          </div>
          <div class="mb-3">
            <label for="dp-rec-notes" class="form-label small fw-semibold">Catatan</label>
            <textarea id="dp-rec-notes" class="form-control" rows="2" [ngModel]="dpRecordNotes()" (ngModelChange)="dpRecordNotes.set($event)"></textarea>
          </div>
        </div>
        <div class="v3-modal-footer">
          <button type="button" class="v3-btn-secondary" (click)="showRecordDpModal.set(false)">Batal</button>
          <button type="button" class="v3-btn-primary" [disabled]="!dpRecordAmount() || dpRecordAmount() <= 0" (click)="submitRecordDp()">
            <i class="bi bi-save me-1"></i> Simpan DP
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Alokasi Potongan DP ke Invoice -->
    <div class="v3-modal-backdrop" *ngIf="showApplyDpModal()" (click)="onBackdropClick($event, 'apply')">
      <div class="v3-modal" role="dialog" aria-modal="true" aria-labelledby="dp-apply-modal-title">
        <div class="v3-modal-header">
          <div>
            <h4 id="dp-apply-modal-title" class="fw-bold fs-5 text-dark m-0">Alokasi Potongan Uang Muka (DP)</h4>
            <div class="text-muted small">Gunakan saldo deposit pelanggan untuk mengurangi sisa tagihan faktur</div>
          </div>
          <button type="button" class="btn-close" (click)="showApplyDpModal.set(false)" aria-label="Tutup dialog alokasi DP"></button>
        </div>
        <div class="v3-modal-body">
          <div class="mb-3">
            <label for="dp-apply-cust" class="form-label small fw-semibold">Pelanggan</label>
            <select id="dp-apply-cust" class="form-select" [ngModel]="dpApplyCustomerId()" (ngModelChange)="onApplyDpCustomerChange($event)">
              <option *ngFor="let c of arService.customers()" [value]="c.id">
                {{ c.name }} (Saldo DP: {{ (c.dpBalance || 0) | rupiah }})
              </option>
            </select>
          </div>
          <div class="alert alert-success py-2 px-3 small d-flex justify-content-between align-items-center mb-3" *ngIf="getCustomer(dpApplyCustomerId()) as cust">
            <span>Saldo DP Tersedia:</span>
            <strong class="v3-mono fs-6">{{ (cust.dpBalance || 0) | rupiah }}</strong>
          </div>
          <div class="mb-3">
            <label for="dp-apply-inv" class="form-label small fw-semibold">Pilih Invoice <span class="text-danger">*</span></label>
            <select id="dp-apply-inv" class="form-select" [ngModel]="dpApplyInvoiceId()" (ngModelChange)="dpApplyInvoiceId.set($event)">
              <option value="" disabled>-- Pilih Invoice Tertagih --</option>
              <option *ngFor="let inv of dpApplyEligibleInvoices()" [value]="inv.id">
                {{ inv.invoiceNumber }} &bull; Sisa: {{ inv.balanceDue | rupiah }} (Status: {{ inv.status }})
              </option>
            </select>
          </div>
          <div class="mb-3">
            <label for="dp-apply-amount" class="form-label small fw-semibold">Nominal Potongan DP <span class="text-danger">*</span></label>
            <input id="dp-apply-amount" type="number" class="form-control v3-mono fs-5 fw-bold text-primary" [ngModel]="dpApplyAmount()" (ngModelChange)="dpApplyAmount.set(+$event)">
          </div>
          <div class="mb-3">
            <label for="dp-apply-notes" class="form-label small fw-semibold">Catatan</label>
            <textarea id="dp-apply-notes" class="form-control" rows="2" [ngModel]="dpApplyNotes()" (ngModelChange)="dpApplyNotes.set($event)"></textarea>
          </div>
        </div>
        <div class="v3-modal-footer">
          <button type="button" class="v3-btn-secondary" (click)="showApplyDpModal.set(false)">Batal</button>
          <button type="button" class="v3-btn-primary" [disabled]="!dpApplyInvoiceId() || !dpApplyAmount() || dpApplyAmount() <= 0" (click)="submitApplyDp()">
            <i class="bi bi-check2-circle me-1"></i> Terapkan DP
          </button>
        </div>
      </div>
    </div>
  `
})
export class DpListComponent {
  private readonly elementRef = inject(ElementRef);
  readonly arService = inject(ArDataService);

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.showRecordDpModal()) {
      this.showRecordDpModal.set(false);
    } else if (this.showApplyDpModal()) {
      this.showApplyDpModal.set(false);
    }
  }

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if ((!this.showRecordDpModal() && !this.showApplyDpModal()) || event.key !== 'Tab') return;
    const focusable = this.elementRef.nativeElement.querySelectorAll(
      '.v3-modal button:not([disabled]), .v3-modal input:not([disabled]), .v3-modal select:not([disabled]), .v3-modal textarea:not([disabled]), .v3-modal [tabindex]:not([tabindex="-1"])'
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

  onBackdropClick(event: MouseEvent, modalType: 'record' | 'apply') {
    if ((event.target as HTMLElement).classList.contains('v3-modal-backdrop')) {
      if (modalType === 'record') this.showRecordDpModal.set(false);
      if (modalType === 'apply') this.showApplyDpModal.set(false);
    }
  }

  dpSearchQuery = signal<string>('');
  selectedDpCustomerId = signal<string | null>(null);

  showRecordDpModal = signal<boolean>(false);
  dpRecordCustomerId = signal<string>('');
  dpRecordAmount = signal<number>(10000000);
  dpRecordMethod = signal<any>('bank_transfer');
  dpRecordChannel = signal<string>('BCA Hotel');
  dpRecordRef = signal<string>('');
  dpRecordNotes = signal<string>('');

  showApplyDpModal = signal<boolean>(false);
  dpApplyCustomerId = signal<string>('');
  dpApplyInvoiceId = signal<string>('');
  dpApplyAmount = signal<number>(0);
  dpApplyNotes = signal<string>('');

  get isViewer(): boolean {
    return this.arService.currentUser().role === 'Viewer';
  }

  getCustomer(customerId: string) {
    return this.arService.getCustomer(customerId);
  }

  customerTotalAvailableDp = computed(() => {
    return this.arService.customers().reduce((sum, c) => sum + (c.dpBalance || 0), 0);
  });

  totalDpDeposits = computed(() => {
    return this.arService.dpTransactions()
      .filter(t => t.type === 'deposit')
      .reduce((sum, t) => sum + t.amount, 0);
  });

  totalDpDeductions = computed(() => {
    return this.arService.dpTransactions()
      .filter(t => t.type === 'applied')
      .reduce((sum, t) => sum + t.amount, 0);
  });

  customerDpSummaries = computed(() => {
    const q = this.dpSearchQuery().toLowerCase().trim();
    const txs = this.arService.dpTransactions();
    return this.arService.customers()
      .filter(c => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))
      .map(c => {
        const custTxs = txs.filter(t => t.customerId === c.id);
        const totalDeposits = custTxs.filter(t => t.type === 'deposit').reduce((sum, t) => sum + t.amount, 0);
        const totalDeductions = custTxs.filter(t => t.type === 'applied').reduce((sum, t) => sum + t.amount, 0);
        return {
          customer: c,
          dpBalance: c.dpBalance || 0,
          totalDeposits,
          totalDeductions
        };
      });
  });

  selectedCustomerDpDetails = computed(() => {
    const custId = this.selectedDpCustomerId();
    if (!custId) return null;
    const cust = this.arService.customers().find(c => c.id === custId);
    if (!cust) return null;
    const txs = this.arService.dpTransactions().filter(t => t.customerId === custId);
    return {
      customer: cust,
      transactions: txs
    };
  });

  dpApplyEligibleInvoices = computed(() => {
    const custId = this.dpApplyCustomerId();
    return this.arService.invoices().filter(i => i.customerId === custId && i.balanceDue > 0 && i.status !== 'Draft' && i.status !== 'Cancelled');
  });

  selectCustomerDp(customerId: string | null) {
    this.selectedDpCustomerId.set(customerId);
  }

  openRecordDpModal(customerId?: string) {
    this.dpRecordCustomerId.set(customerId || this.arService.customers()[0]?.id || '');
    this.dpRecordAmount.set(10000000);
    this.dpRecordRef.set('TRF-DP-' + Math.floor(100000 + Math.random() * 900000));
    this.dpRecordNotes.set('Setoran uang muka');
    this.showRecordDpModal.set(true);
  }

  openApplyDpModal(customerId?: string) {
    const targetCustomerId = customerId || this.arService.customers().find(c => (c.dpBalance || 0) > 0)?.id || this.arService.customers()[0]?.id || '';
    this.dpApplyCustomerId.set(targetCustomerId);
    const eligible = this.dpApplyEligibleInvoices();
    if (eligible.length > 0) {
      this.dpApplyInvoiceId.set(eligible[0].id);
      const cust = this.getCustomer(this.dpApplyCustomerId());
      const maxCut = Math.min(eligible[0].balanceDue, cust?.dpBalance || 0);
      this.dpApplyAmount.set(maxCut);
    } else {
      this.dpApplyInvoiceId.set('');
      this.dpApplyAmount.set(0);
    }
    this.showApplyDpModal.set(true);
  }

  onApplyDpCustomerChange(custId: string) {
    this.dpApplyCustomerId.set(custId);
    const eligible = this.dpApplyEligibleInvoices();
    if (eligible.length > 0) {
      this.dpApplyInvoiceId.set(eligible[0].id);
      const cust = this.getCustomer(custId);
      this.dpApplyAmount.set(Math.min(eligible[0].balanceDue, cust?.dpBalance || 0));
    } else {
      this.dpApplyInvoiceId.set('');
      this.dpApplyAmount.set(0);
    }
  }

  submitRecordDp() {
    if (!this.dpRecordAmount() || this.dpRecordAmount() <= 0) return;
    this.arService.recordCustomerDp({
      customerId: this.dpRecordCustomerId(),
      amount: this.dpRecordAmount(),
      method: this.dpRecordMethod(),
      paymentChannel: this.dpRecordChannel(),
      referenceNumber: this.dpRecordRef() || `DP-REF-${Date.now()}`,
      notes: this.dpRecordNotes()
    });
    this.showRecordDpModal.set(false);
  }

  submitApplyDp() {
    if (!this.dpApplyInvoiceId() || !this.dpApplyAmount() || this.dpApplyAmount() <= 0) return;
    this.arService.applyCustomerDp({
      customerId: this.dpApplyCustomerId(),
      invoiceId: this.dpApplyInvoiceId(),
      amount: this.dpApplyAmount(),
      notes: this.dpApplyNotes()
    });
    this.showApplyDpModal.set(false);
  }
}
