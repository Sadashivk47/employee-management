import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  employeeName: string;
  isBulk?: boolean;
}

export default function DeleteModal({ isOpen, onClose, onConfirm, employeeName, isBulk = false }: DeleteModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            id="delete-modal-backdrop"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              id="delete-modal-content"
              className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 relative pointer-events-auto overflow-hidden"
            >
              {/* Subtle top decoration strip */}
              <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-rose-500 to-red-600" />

              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              {/* Content Layout */}
              <div className="flex items-start gap-4 mt-1">
                <div className="p-3 bg-rose-50 rounded-xl text-rose-600 shrink-0">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                
                <div className="space-y-1.5 flex-1 pr-4">
                  <h3 className="text-base font-bold font-headline text-slate-950">
                    Confirm Deletion
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    {isBulk ? (
                      <>
                        Are you sure you want to permanently delete the <strong>{employeeName}</strong>? All associated personal records, banking configurations, and contact details will be lost forever.
                      </>
                    ) : (
                      <>
                        Are you sure you want to permanently delete the profile record of <strong>{employeeName}</strong>? This action cannot be undone.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button
                  id="btn-delete-cancel"
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-slate-200 hover:border-slate-300 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                
                <button
                  id="btn-delete-confirm"
                  type="button"
                  onClick={onConfirm}
                  className="inline-flex items-center gap-1.5 px-4.5 py-2 bg-rose-600 hover:bg-rose-500 hover:shadow-lg active:scale-95 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Permanently Delete</span>
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
