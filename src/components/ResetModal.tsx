import React from 'react';
import { RotateCcw, X } from 'lucide-react';

interface ResetModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ResetModal: React.FC<ResetModalProps> = ({
  open,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/30 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-float border border-border-warm animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-coral-soft text-coral-deep">
            <RotateCcw className="size-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl p-1.5 text-cocoa hover:bg-cream-soft"
            aria-label="Закрыть"
          >
            <X className="size-5" />
          </button>
        </div>

        <h3
          id="reset-modal-title"
          className="mt-4 text-lg font-bold text-espresso"
        >
          Сбросить весь прогресс?
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-cocoa">
          Будут очищены сохранённые ответы, лучшие баллы, история попыток и
          собранные миксы в карусели. Это действие нельзя отменить.
        </p>

        <div className="mt-6 flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-2xl border border-border-warm bg-cream-soft py-3 text-sm font-semibold text-espresso transition hover:bg-cream-warm"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-2xl bg-coral py-3 text-sm font-semibold text-white transition hover:bg-coral-deep"
          >
            Сбросить
          </button>
        </div>
      </div>
    </div>
  );
};
