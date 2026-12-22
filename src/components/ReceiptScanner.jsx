import { useRef, useState } from 'react';
import { Button } from './ui/Button';
import { localDay } from '@/lib/dates';
import { receiptFields } from '@/lib/receipt';

export function ReceiptScanner({ open }) {
  const photo = useRef();
  const file = useRef();
  const [busy, set] = useState(false);
  const [message, show] = useState('');
  async function scan(event) {
    const image = event.target.files[0];
    event.target.value = '';
    if (!image) return;
    if (!image.type.startsWith('image/') || image.size > 15 * 1024 * 1024) return show('Choose an image up to 15 MB.');
    set(true);
    show('Reading your receipt on this device…');
    let worker;
    try {
      const { createWorker } = await import('tesseract.js');
      worker = await createWorker('eng', 1, {
        workerPath: '/ocr/worker.min.js', corePath: '/ocr', langPath: '/ocr',
        workerBlobURL: false, errorHandler: () => show('Could not read this receipt. Try a sharper photo.'),
      });
      const { data } = await worker.recognize(image);
      const result = receiptFields(data.text);
      show('');
      open({ ...result, date: result.date && result.date <= localDay() ? result.date : '', scanned: true });
    } catch {
      show('Scan failed. Try a clearer image or add the expense manually.');
    } finally {
      if (worker) await worker.terminate();
      set(false);
    }
  }
  return <div className="mb-4 flex flex-wrap gap-2">
    <input hidden type="file" accept="image/*" capture="environment" ref={photo} onChange={scan} />
    <input hidden type="file" accept="image/*" ref={file} onChange={scan} />
    <Button variant="soft" disabled={busy} onClick={() => photo.current.click()}>Scan receipt</Button>
    <Button variant="secondary" disabled={busy} onClick={() => file.current.click()}>Upload photo</Button>
    <p className="w-full text-xs text-muted" role="status">{message || 'English text · Photo stays on your device. Review before saving.'}</p>
  </div>;
}
