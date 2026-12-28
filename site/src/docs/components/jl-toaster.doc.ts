import { download, toast } from '@syware/jlib';

import type { JlButton, JlDialog, JlToaster, ToastOptions } from '@syware/jlib';
import type { ComponentDoc } from '../../types/docs.types';

const TONE_TOASTS: Record<string, ToastOptions> = {
  danger: { heading: 'Payment failed', text: 'The card was declined. Try another one.', tone: 'danger' },
  info: { heading: 'Update available', text: 'Version 2.4 brings offline mode.', tone: 'info' },
  neutral: { heading: 'Link copied', text: 'Anyone with the link can view the board.' },
  ok: { heading: 'Changes saved', text: 'Your profile is up to date.', tone: 'ok' },
  warn: { heading: 'Storage almost full', text: 'You have used 92% of 10 GB.', tone: 'warn' },
};

// The upload of the progress example: a step every so often until it is done.
const UPLOAD_STEP_MS = 400;
const UPLOAD_STEP = 20;
const PERCENT = 100;
// The file of the download example: rows of a report, made in the page.
const REPORT_ROWS = 200_000;

/** Uploads nothing, but shows how a toast follows work that takes a while. */
function fakeUpload(): void {
  const upload = toast({
    closable: false,
    duration: 0,
    heading: 'Uploading report.pdf',
    icon: 'upload',
    progress: 0,
    text: '0 of 2.4 MB',
    working: true,
  });
  const sent = { percent: 0 };
  const timer = window.setInterval(() => {
    sent.percent += UPLOAD_STEP;
    if (sent.percent < PERCENT) {
      upload.update({ progress: sent.percent, text: `${((2.4 * sent.percent) / PERCENT).toFixed(1)} of 2.4 MB` });
      return;
    }
    window.clearInterval(timer);
    upload.update({
      closable: true,
      duration: 5000,
      icon: '',
      text: 'Shared with the team.',
      tone: 'ok',
      working: false,
    });
  }, UPLOAD_STEP_MS);
}

/** A report made in the page, downloaded as a server's file would be. */
function downloadReport(): void {
  const rows = Array.from({ length: REPORT_ROWS }, (_, index) => `${index},row ${index}`).join('\n');
  const url = URL.createObjectURL(new Blob([rows], { type: 'text/csv' }));
  void download(url, { fileName: 'report.csv', title: 'Report of the quarter' }).finally(() =>
    URL.revokeObjectURL(url)
  );
}

/** Calls `action` when the button of the example is pressed. */
function onPress(root: HTMLElement, selector: string, action: () => void): void {
  root.querySelector<JlButton>(selector)?.events.register('press', action);
}

export const doc: ComponentDoc = {
  className: 'JlToaster',
  description: `The toaster is the place where toasts appear: a corner or an edge of the window, the newest nearest the
edge, at most max at a time (older ones wait for newer ones to close). It sits in the top layer, so its toasts show
over open dialogs too, and it is a polite live region: screen readers read each new toast without being cut off.
While a jl-dialog, a jl-drawer or the command palette is open, the toaster sits inside it: a modal makes everything
outside it inert, and a toast must stay within reach. It goes back to its place when the modal closes.

Most pages never write one: import toast from jlib and call toast({ heading, text, tone }) from anywhere. It
finds the page's toaster, or puts one at the end of the body the first time, and returns a handle whose dismiss()
closes the toast early. Its toasts close after 5 seconds (8 for an error, or with an action to press) and have a
close button, unless the options say otherwise. Write a jl-toaster in the page yourself to choose the placement: toast() then uses it.`,
  examples: [
    {
      description: 'toast() from anywhere: the first call puts a toaster at the bottom right of the page.',
      html: `
        <div class="row">
          <jl-button class="tone-neutral" label="Neutral"></jl-button>
          <jl-button class="tone-ok" icon="circle-check" label="Saved"></jl-button>
          <jl-button class="tone-info" icon="info" label="Info"></jl-button>
          <jl-button class="tone-warn" icon="triangle-alert" label="Warning"></jl-button>
          <jl-button class="tone-danger" icon="circle-x" label="Error"></jl-button>
        </div>`,
      script: `
        import { toast } from '@syware/jlib';

        root.querySelector('.tone-ok').events.register('press', () =>
          toast({ heading: 'Changes saved', text: 'Your profile is up to date.', tone: 'ok' })
        );
        root.querySelector('.tone-danger').events.register('press', () =>
          toast({ heading: 'Payment failed', text: 'The card was declined. Try another one.', tone: 'danger' })
        );
        // … one button per tone`,
      setup: (root) => {
        for (const [tone, options] of Object.entries(TONE_TOASTS)) {
          onPress(root, `.tone-${tone}`, () => toast(options));
        }
      },
      title: 'Each tone',
    },
    {
      description: 'An action such as Undo: onAction runs, then the toast closes.',
      html: `
        <div class="row">
          <jl-button class="archive" icon="inbox" label="Archive the message"></jl-button>
        </div>`,
      script: `
        root.querySelector('.archive').events.register('press', () =>
          toast({
            heading: 'Message archived',
            text: 'It moved to the Archive folder.',
            actionLabel: 'Undo',
            duration: 8000,
            onAction: () => toast({ heading: 'Message restored', tone: 'ok' }),
          })
        );`,
      setup: (root) =>
        onPress(root, '.archive', () =>
          toast({
            actionLabel: 'Undo',
            duration: 8000,
            heading: 'Message archived',
            onAction: () => toast({ heading: 'Message restored', tone: 'ok' }),
            text: 'It moved to the Archive folder.',
          })
        ),
      title: 'With an action',
    },
    {
      description:
        'A toast that stays (duration 0) while the work runs, its bar showing how far (working, progress), updated from code by its handle, then closing by itself once done.',
      html: `
        <div class="row">
          <jl-button class="upload" variant="primary" icon="upload" label="Upload report.pdf"></jl-button>
        </div>`,
      script: `
        const upload = toast({ heading: 'Uploading report.pdf', icon: 'upload', duration: 0, closable: false,
          working: true, progress: 0, text: '0 of 2.4 MB' });
        // As the work goes on:
        upload.update({ progress: 40, text: '1.0 of 2.4 MB' });
        // Once it is done:
        upload.update({ working: false, tone: 'ok', icon: '', text: 'Shared with the team.', duration: 5000,
          closable: true });`,
      setup: (root) => onPress(root, '.upload', fakeUpload),
      title: 'Work in progress',
    },
    {
      description:
        'download() fetches a file with its progress in a toast: the time the server takes to prepare it, the bytes received, then the name it was saved under, or why it failed. Its Cancel stops it.',
      html: `
        <div class="row">
          <jl-button class="download" icon="download" label="Download the report"></jl-button>
        </div>`,
      script: `
        import { download } from '@syware/jlib';

        root.querySelector('.download').events.register('press', () =>
          download('/api/reports/q3.csv', { title: 'Report of the quarter' })
        );`,
      setup: (root) => onPress(root, '.download', downloadReport),
      title: 'Downloading a file',
    },
    {
      description: 'A toaster of your own decides where its toasts go: notify() shows one in it.',
      html: `
        <div class="row">
          <jl-button class="top" label="Notify at the top"></jl-button>
        </div>
        <jl-toaster class="top-toaster" placement="top-center" max="2"></jl-toaster>`,
      script: `
        const toaster = root.querySelector('jl-toaster');
        root.querySelector('.top').events.register('press', () =>
          toaster.notify({ heading: 'Connected', text: 'Live updates are on.', tone: 'info' })
        );`,
      setup: (root) => {
        const toaster = root.querySelector<JlToaster>('jl-toaster.top-toaster');
        onPress(root, '.top', () =>
          toaster?.notify({ heading: 'Connected', text: 'Live updates are on.', tone: 'info' })
        );
      },
      title: 'Placement',
    },
    {
      description: 'In the top layer, toasts show over an open dialog.',
      html: `
        <div class="row">
          <jl-button class="open-settings" label="Open settings"></jl-button>
        </div>
        <jl-dialog class="settings" heading="Notifications" size="sm">
          <p>Save to see the toast over this dialog.</p>
          <jl-button slot="actions" class="save" variant="primary" label="Save"></jl-button>
        </jl-dialog>`,
      script: `
        const dialog = root.querySelector('jl-dialog');
        root.querySelector('.open-settings').events.register('press', () => dialog.show());
        root.querySelector('.save').events.register('press', () =>
          toast({ heading: 'Settings saved', tone: 'ok' })
        );`,
      setup: (root) => {
        const dialog = root.querySelector<JlDialog>('jl-dialog.settings');
        onPress(root, '.open-settings', () => dialog?.show());
        onPress(root, '.save', () => toast({ heading: 'Settings saved', tone: 'ok' }));
      },
      title: 'Over a dialog',
    },
  ],
  job: 'feedback',
  keywords: 'snackbar, notifications, toasts',
  level: 'organism',
  methods: [
    {
      description: 'Shows a toast in this toaster: 5 seconds and a close button unless the options say otherwise.',
      name: 'notify',
      signature: 'notify(options: ToastOptions): ToastHandle',
    },
    {
      description:
        "A function, not a method: shows a toast in the page's toaster, made on first use. Options: heading, text, tone, icon, duration, closable, actionLabel, onAction, working, progress. The handle's update() changes them while it shows.",
      name: 'toast',
      signature: 'toast(options: ToastOptions): { update(changes: ToastOptions): void; dismiss(): void }',
    },
    {
      description:
        'A function: downloads a file with its progress in a toast, and saves it under the name the server gives. Options: title, fileName, init (the request; its signal cancels the download too), texts (preparing, received, receivedOf, saved, failed, cancel, with {time}, {received}, {total}, {name}, {size} and {error}). Says how it ended.',
      name: 'download',
      signature: 'download(url: string, options?: DownloadOptions): Promise<DownloadResult>',
    },
    {
      description:
        "A function: the texts download() says unless its options give others, in jlib's language (jlTexts), their placeholders left to fill.",
      name: 'downloadTexts',
      signature: 'downloadTexts(): DownloadTexts',
    },
  ],
  name: 'Toaster',
  playground: {
    attributes: { max: '3', placement: 'bottom-right' },
    setup: (element) => {
      const toaster = element as JlToaster;
      const sample = Object.values(TONE_TOASTS);
      const counter = { next: 0 };
      const button = document.createElement('jl-button') as JlButton;
      button.setAttribute('label', 'Show a toast');
      button.setAttribute('variant', 'primary');
      button.events.register('press', () => {
        const options = sample[counter.next % sample.length] ?? {};
        counter.next += 1;
        toaster.notify(options);
      });
      toaster.before(button);
    },
  },
  props: [
    {
      attribute: 'placement',
      control: {
        kind: 'select',
        options: ['bottom-right', 'bottom-center', 'bottom-left', 'top-right', 'top-center'],
      },
      default: "'bottom-right'",
      description: 'Where the toasts stack.',
      name: 'placement',
      type: "'top-right' | 'top-center' | 'bottom-right' | 'bottom-center' | 'bottom-left'",
    },
    {
      attribute: 'max',
      control: { kind: 'number', max: 20, min: 1 },
      default: '3',
      description: 'How many toasts show at once; the older ones wait.',
      name: 'max',
      type: 'number',
    },
    {
      attribute: 'label',
      control: { kind: 'text' },
      default: "''",
      description: "The name of the region for screen readers. Empty: jlib's own text, in the language shown.",
      name: 'label',
      type: 'string',
    },
  ],
  slots: [{ description: 'The toasts; notify() and toast() add them here.', name: '' }],
  styling: [
    { description: 'The region in the top layer that holds the toasts.', name: 'base' },
    { description: 'The width of the toasts: 380px.', name: '--width' },
    { description: 'The distance from the edges of the window: 16px.', name: '--edge' },
    {
      description:
        'The distance from the bottom for the bottom placements: --edge, above the tab bar of an app shell (--jl-shell-bottom).',
      name: '--edge-bottom',
    },
  ],
  summary: 'The corner of the window where toasts stack, and toast() to show one from anywhere.',
  tag: 'jl-toaster',
};
