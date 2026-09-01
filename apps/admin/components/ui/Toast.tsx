'use client';

import { toast } from 'sonner';

export default function ToastTest() {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={() => toast.success('Admin toast, system is working.')}
        className="rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536]"
      >
        Test Success
      </button>

      <button
        type="button"
        onClick={() => toast.error('This is a test error message.')}
        className="rounded-lg bg-[#B9827D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9E6B67]"
      >
        Test Error
      </button>

      <button
        type="button"
        onClick={() => toast.warning('This is a test warning message.')}
        className="rounded-lg bg-[#C5A46D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9E7D4C]"
      >
        Test Warning
      </button>

      <button
        type="button"
        onClick={() => toast.info('This is a test information message.')}
        className="rounded-lg border border-[#DCE4DE] bg-white px-4 py-2.5 text-sm font-semibold text-[#1F5C45] transition hover:bg-[#E8F1EC]"
      >
        Test Info
      </button>
    </div>
  );
}
