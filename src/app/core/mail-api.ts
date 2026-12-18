/* istanbul ignore file -- Angular service, covered by Playwright e2e */
import { Injectable } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';
import { Account, MailFolder, MessageSummary, MessageBody, Draft } from './models';
import { DEMO_ACCOUNTS, DEMO_FOLDERS, DEMO_MESSAGES, DEMO_BODY } from './demo-data';

const inTauri = (): boolean => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

@Injectable({ providedIn: 'root' })
export class MailApi {
  listAccounts(): Promise<Account[]> {
    return inTauri() ? invoke<Account[]>('list_accounts') : Promise.resolve(DEMO_ACCOUNTS);
  }

  addAccount(account: Omit<Account, 'id' | 'unread'>, secret: string): Promise<Account> {
    return inTauri() ? invoke<Account>('add_account', { account, secret })
                     : Promise.resolve({ ...account, id: 'demo-' + Date.now(), unread: 0 });
  }

  listFolders(accountId: string): Promise<MailFolder[]> {
    return inTauri() ? invoke<MailFolder[]>('list_folders', { accountId })
                     : Promise.resolve(DEMO_FOLDERS.filter((f) => f.accountId === accountId));
  }

  listMessages(folderId: string): Promise<MessageSummary[]> {
    return inTauri() ? invoke<MessageSummary[]>('list_messages', { folderId })
                     : Promise.resolve(DEMO_MESSAGES.filter((m) => m.folderId === folderId));
  }

  openMessage(messageId: string, loadRemote = false): Promise<MessageBody> {
    return inTauri() ? invoke<MessageBody>('open_message', { messageId, loadRemote })
                     : Promise.resolve({ ...DEMO_BODY, id: messageId, remoteBlocked: !loadRemote });
  }

  syncAccount(accountId: string): Promise<void> {
    return inTauri() ? invoke<void>('sync_account', { accountId }) : Promise.resolve();
  }

  sendMessage(draft: Draft): Promise<void> {
    return invoke<void>('send_message', { draft });
  }
}
