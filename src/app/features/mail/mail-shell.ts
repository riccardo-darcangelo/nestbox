/* istanbul ignore file -- Angular component, covered by Playwright e2e */
import { Component, inject, signal, computed, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { MailApi } from '../../core/mail-api';
import { Account, MailFolder, MessageSummary, MessageBody, Draft } from '../../core/models';
import { matchesQuery } from '../../core/search';
import { orderAccounts, reorder, toggle } from '../../core/account-layout';
import { inboxFolderIds, byDateDesc } from '../../core/inbox';
import { AccountForm } from '../accounts/account-form';

const ORDER_KEY = 'nestbox.accountOrder.v1';
const COLLAPSED_KEY = 'nestbox.accountCollapsed.v1';

@Component({
  selector: 'nb-mail-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormsModule, TranslatePipe, AccountForm],
  template: `
    <div class="mail">
      <aside class="folders" aria-label="Konten und Ordner">
        <header class="col-head">
          <input class="search" type="search" [placeholder]="'mail.search' | t"
                 [ngModel]="query()" (ngModelChange)="query.set($event)" [attr.aria-label]="'mail.search' | t" />
        </header>
        <div class="scroll">
          @if (accounts().length > 1) {
            <button class="unified" type="button" [class.sel]="unified()" (click)="selectUnified()">
              <span class="u-ic" aria-hidden="true">✉</span>
              <span class="u-name">{{ 'mail.allInboxes' | t }}</span>
            </button>
          }
          @for (acc of orderedAccounts(); track acc.id) {
            <button class="account" type="button" draggable="true" [class.over]="overId() === acc.id"
                    [attr.aria-expanded]="!isCollapsed(acc.id)"
                    (click)="toggleCollapse(acc.id)"
                    (dragstart)="dragId.set(acc.id)"
                    (dragend)="endDrag()"
                    (dragover)="$event.preventDefault(); overId.set(acc.id)"
                    (dragleave)="overId.set(null)"
                    (drop)="$event.preventDefault(); onDrop(acc.id)">
              <svg class="chev" [class.open]="!isCollapsed(acc.id)" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M4.5 2.5 L8 6 L4.5 9.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              @if (acc.unread > 0) { <span class="dot" [style.background]="acc.color"></span> }
              <span class="acc-name">{{ acc.displayName }}</span>
              <span class="acc-mail">{{ acc.email }}</span>
            </button>
            @if (!isCollapsed(acc.id)) {
              @for (f of foldersOf(acc.id); track f.id) {
                <button class="folder" type="button" [class.sel]="!unified() && f.id === activeFolderId()" [class.has-unread]="f.unread > 0" (click)="selectFolder(f)">
                  <span class="f-name">{{ f.name }}</span>
                  @if (f.unread > 0) { <span class="badge">{{ f.unread }}</span> }
                </button>
              }
            }
          }
        </div>
        <button class="add-acc" type="button" (click)="adding.set(true)">+ {{ 'accounts.add' | t }}</button>
        <button class="new-mail" type="button" (click)="startCompose()">{{ 'mail.newMail' | t }}</button>
      </aside>

      <section class="list" aria-label="Nachrichtenliste">
        <header class="col-head list-head">
          <h1>{{ unified() ? ('mail.allInboxes' | t) : activeFolderName() }}</h1>
          <button class="ghost" type="button" (click)="syncAll()" [class.spin]="syncing()" [title]="'mail.sync' | t">⟳</button>
        </header>
        @if (errorMsg(); as err) {
          <div class="sync-error" role="alert">
            <span>{{ 'mail.error' | t }}: {{ err }}</span>
            <button type="button" class="ghost" (click)="errorMsg.set(null)" [attr.aria-label]="'mail.close' | t">✕</button>
          </div>
        }
        <div class="scroll">
          @for (m of filteredMessages(); track m.id) {
            <button class="row" type="button" [class.sel]="m.id === activeMessageId()" [class.unseen]="!m.seen"
                    [style.boxShadow]="unified() ? ('inset 3px 0 0 ' + accountColor(m.accountId)) : null"
                    (click)="openMessage(m)">
              <div class="row-top">
                <span class="from">
                  @if (!m.seen) { <span class="unread-dot" aria-hidden="true"></span> }
                  {{ m.fromName || m.fromAddress }}
                </span>
                <span class="date">{{ m.date | date: 'dd.MM.' }}</span>
              </div>
              <div class="subject">
                @if (m.flagged) { <span class="flag" [attr.aria-label]="'mail.flagged' | t">★</span> }
                {{ m.subject }}
              </div>
              <div class="preview">{{ m.preview }}</div>
            </button>
          } @empty {
            <p class="empty">{{ 'mail.empty' | t }}</p>
          }
        </div>
      </section>

      <article class="reader" aria-label="Lesebereich">
        @if (activeMessage(); as m) {
          <header class="reader-head">
            <h2>{{ m.subject }}</h2>
            <div class="meta">
              <span class="from">{{ m.fromName }}</span>
              <span class="addr">&lt;{{ m.fromAddress }}&gt;</span>
              <span class="date">{{ m.date | date: 'dd.MM.yyyy HH:mm' }}</span>
            </div>
          </header>
          @if (body()?.remoteBlocked) {
            <div class="privacy" role="status">
              {{ 'mail.remoteBlocked' | t }}
              <button type="button" (click)="loadRemote()">{{ 'mail.loadOnce' | t }}</button>
            </div>
          }
          <div class="body">{{ body()?.text || '…' }}</div>
        } @else {
          <div class="reader-empty">{{ 'mail.pickMessage' | t }}</div>
        }
      </article>

      @if (draft(); as d) {
        <div class="composer-backdrop" (click)="cancelCompose()"></div>
        <form class="composer" (submit)="send($event)">
          <header class="composer-head"><span>{{ 'mail.newMessage' | t }}</span>
            <button class="ghost" type="button" (click)="cancelCompose()" [attr.aria-label]="'mail.close' | t">✕</button>
          </header>
          <input class="c-field" [placeholder]="'mail.to' | t" [(ngModel)]="d.to" name="to" [attr.aria-label]="'mail.to' | t" />
          <input class="c-field" [placeholder]="'mail.subject' | t" [(ngModel)]="d.subject" name="subject" [attr.aria-label]="'mail.subject' | t" />
          <textarea class="c-body" [placeholder]="'mail.message' | t" [(ngModel)]="d.body" name="body" [attr.aria-label]="'mail.message' | t"></textarea>
          <footer class="composer-foot"><button class="primary" type="submit">{{ 'mail.send' | t }}</button></footer>
        </form>
      }

      @if (adding()) {
        <div class="composer-backdrop" (click)="adding.set(false)"></div>
        <div class="account-modal">
          <header class="composer-head"><span>{{ 'accounts.addTitle' | t }}</span>
            <button class="ghost" type="button" (click)="adding.set(false)" [attr.aria-label]="'mail.close' | t">✕</button>
          </header>
          <div class="account-modal-body">
            <nb-account-form (added)="onAdded()" />
          </div>
        </div>
      }
    </div>
  `,
  styleUrl: './mail-shell.css',
})
export class MailShell implements OnInit, OnDestroy {
  private readonly api = inject(MailApi);

  readonly accounts = signal<Account[]>([]);
  readonly folders = signal<MailFolder[]>([]);
  readonly messages = signal<MessageSummary[]>([]);
  readonly activeFolderId = signal<string | null>(null);
  readonly activeMessageId = signal<string | null>(null);
  readonly body = signal<MessageBody | null>(null);
  readonly draft = signal<Draft | null>(null);
  readonly adding = signal(false);
  readonly unified = signal(false);
  readonly syncing = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly query = signal('');

  private timer?: ReturnType<typeof setInterval>;
  private static readonly SYNC_MS = 60_000;

  readonly order = signal<string[]>(this.load(ORDER_KEY));
  readonly collapsed = signal<string[]>(this.load(COLLAPSED_KEY));
  readonly dragId = signal<string | null>(null);
  readonly overId = signal<string | null>(null);

  readonly orderedAccounts = computed(() => orderAccounts(this.accounts(), this.order()));
  readonly activeMessage = computed(() => this.messages().find((m) => m.id === this.activeMessageId()) ?? null);
  readonly activeFolderName = computed(() => this.folders().find((f) => f.id === this.activeFolderId())?.name ?? 'Inbox');
  readonly filteredMessages = computed(() => this.messages().filter((m) => matchesQuery(m, this.query())));

  async ngOnInit(): Promise<void> {
    await this.reload();
    await this.syncAll();
    this.timer = setInterval(() => void this.syncAll(), MailShell.SYNC_MS);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  // Sync every account, then refresh the current view without dropping the open message.
  async syncAll(): Promise<void> {
    const accs = this.accounts();
    if (!accs.length || this.syncing()) return;
    this.syncing.set(true);
    try {
      const results = await Promise.allSettled(accs.map((a) => this.api.syncAccount(a.id)));
      const failed = results.find((r) => r.status === 'rejected');
      this.errorMsg.set(failed ? String((failed as PromiseRejectedResult).reason) : null);
      await this.refreshView();
    } finally {
      this.syncing.set(false);
    }
  }

  private async refreshView(): Promise<void> {
    await this.refreshCounts();
    await this.loadMessages();
  }

  // Reload accounts and folders so unread dots and badges reflect the store.
  private async refreshCounts(): Promise<void> {
    this.accounts.set(await this.api.listAccounts());
    const all: MailFolder[] = [];
    for (const a of this.accounts()) all.push(...(await this.api.listFolders(a.id)));
    this.folders.set(all);
  }

  private async loadMessages(): Promise<void> {
    if (this.unified()) {
      const all: MessageSummary[] = [];
      for (const id of inboxFolderIds(this.folders())) all.push(...(await this.api.listMessages(id)));
      this.messages.set(byDateDesc(all));
      return;
    }
    const f = this.folders().find((x) => x.id === this.activeFolderId());
    if (f) this.messages.set(await this.api.listMessages(f.id));
  }

  private async reload(): Promise<void> {
    const accs = await this.api.listAccounts();
    this.accounts.set(accs);
    const all: MailFolder[] = [];
    for (const a of accs) all.push(...(await this.api.listFolders(a.id)));
    this.folders.set(all);
    if (this.unified()) {
      await this.selectUnified();
      return;
    }
    const inbox = all.find((f) => f.role === 'inbox');
    if (inbox && !this.activeFolderId()) await this.selectFolder(inbox);
  }

  async onAdded(): Promise<void> {
    this.adding.set(false);
    await this.reload();
  }

  async selectUnified(): Promise<void> {
    this.unified.set(true);
    this.activeFolderId.set(null);
    this.activeMessageId.set(null);
    this.body.set(null);
    await this.loadMessages();
  }

  accountColor(accountId: string): string {
    return this.accounts().find((a) => a.id === accountId)?.color ?? 'transparent';
  }

  isCollapsed(id: string): boolean {
    return this.collapsed().includes(id);
  }

  toggleCollapse(id: string): void {
    const next = toggle(this.collapsed(), id);
    this.collapsed.set(next);
    this.save(COLLAPSED_KEY, next);
  }

  endDrag(): void {
    this.dragId.set(null);
    this.overId.set(null);
  }

  onDrop(toId: string): void {
    const from = this.dragId();
    this.endDrag();
    if (!from) return;
    const next = reorder(this.orderedAccounts().map((a) => a.id), from, toId);
    this.order.set(next);
    this.save(ORDER_KEY, next);
  }

  private load(key: string): string[] {
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  }

  private save(key: string, v: string[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      // storage unavailable; order/collapse stay for this session only
    }
  }

  foldersOf(accountId: string): MailFolder[] {
    return this.folders().filter((f) => f.accountId === accountId);
  }

  async selectFolder(f: MailFolder): Promise<void> {
    this.unified.set(false);
    this.activeFolderId.set(f.id);
    this.activeMessageId.set(null);
    this.body.set(null);
    await this.loadMessages();
  }

  async openMessage(m: MessageSummary): Promise<void> {
    this.activeMessageId.set(m.id);
    this.body.set(await this.api.openMessage(m.id, false));
    if (!m.seen) {
      this.messages.update((list) => list.map((x) => (x.id === m.id ? { ...x, seen: true } : x)));
      await this.refreshCounts();
    }
  }

  async loadRemote(): Promise<void> {
    const id = this.activeMessageId();
    if (id) this.body.set(await this.api.openMessage(id, true));
  }

  startCompose(): void {
    this.draft.set({ accountId: this.accounts()[0]?.id ?? '', to: '', subject: '', body: '' });
  }

  cancelCompose(): void {
    this.draft.set(null);
  }

  async send(ev: Event): Promise<void> {
    ev.preventDefault();
    const d = this.draft();
    if (!d) return;
    try {
      await this.api.sendMessage(d);
      this.draft.set(null);
      await this.syncAll();
    } catch (e) {
      this.errorMsg.set(String(e));
    }
  }
}
