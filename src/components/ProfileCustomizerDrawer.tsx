import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Upload, X } from 'lucide-react';
import { DEFAULT_PORTRAIT_URL } from '../data/portfolioData';
import { Language, ProfileData } from '../types/portfolio';

interface ProfileCustomizerDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: ProfileData;
  onSaveProfile: (updated: ProfileData) => void;
  onResetProfile: () => void;
  lang: Language;
}

export const ProfileCustomizerDrawer: React.FC<ProfileCustomizerDrawerProps> = ({
  open,
  onClose,
  profile,
  onSaveProfile,
  onResetProfile,
  lang,
}) => {
  const [draft, setDraft] = useState<ProfileData>(profile);
  const [uploadNotice, setUploadNotice] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraft(profile);
    setUploadNotice('');
  }, [profile, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const t = (idText: string, enText: string) => (lang === 'id' ? idText : enText);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setUploadNotice(
        t(
          'Ukuran gambar terlalu besar (maksimal 4 MB).',
          'Image file is too large (max 4 MB).'
        )
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const next = { ...draft, portraitUrl: reader.result };
        setDraft(next);
        onSaveProfile(next);
        setUploadNotice(
          t(
            'Foto diperbarui pada halaman utama dan profil.',
            'Photo updated on the hero stage and profile.'
          )
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full overflow-y-auto bg-[#EAF3E7] dark:bg-[#13261C] border-l border-[#3B8F7B]/35 text-[#0F1F16] dark:text-[#EAF3E7] p-6 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h2 id="customizer-title" className="font-display text-lg font-bold">
              {t('Sesuaikan Profil & Foto', 'Customize Profile & Photo')}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t(
                'Perubahan disimpan otomatis di peramban Anda.',
                'Changes are saved locally in your browser.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label={t('Tutup panel', 'Close panel')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3D Portrait Photo Uploader */}
        <div className="space-y-3 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60">
          <div className="flex items-center gap-4">
            <img
              src={draft.portraitUrl}
              alt={draft.name}
              width={479}
              height={727}
              referrerPolicy="no-referrer"
              className="w-16 h-20 object-contain object-top shrink-0"
            />
            <div className="space-y-2 flex-1 min-w-0">
              <div className="text-xs font-semibold">
                {t('Foto Profil (Tanpa Background)', 'Profile Cutout Photo')}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#A7F432] hover:bg-[#95dc28] text-[#0F1F16] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t('Unggah Foto', 'Upload Photo')}</span>
                </button>
                {draft.portraitUrl !== DEFAULT_PORTRAIT_URL && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...draft, portraitUrl: DEFAULT_PORTRAIT_URL };
                      setDraft(next);
                      onSaveProfile(next);
                      setUploadNotice(
                        t('Kembali ke foto profil bawaan.', 'Restored default portrait.')
                      );
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{t('Foto Bawaan', 'Default Photo')}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
          {uploadNotice && (
            <p className="text-xs text-[#2A6E5E] dark:text-[#A7F432]">{uploadNotice}</p>
          )}
        </div>

        {/* Editable Fields */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {t('Nama Lengkap', 'Full Name')}
            </label>
            <input
              type="text"
              required
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {t('Peran / Spesialisasi', 'Role / Title')}
            </label>
            <input
              type="text"
              required
              value={draft.role[lang]}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  role: { ...draft.role, [lang]: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {t('Lokasi', 'Location')}
            </label>
            <input
              type="text"
              required
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {t('Headline Utama', 'Hero Headline')}
            </label>
            <textarea
              rows={2}
              required
              value={draft.headline[lang]}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  headline: { ...draft.headline, [lang]: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {t('Ringkasan Singkat', 'Short Bio')}
            </label>
            <textarea
              rows={3}
              required
              value={draft.summary[lang]}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  summary: { ...draft.summary, [lang]: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Email
              </label>
              <input
                type="email"
                required
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {t('Telepon / WhatsApp', 'Phone')}
              </label>
              <input
                type="text"
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#A7F432]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => {
                onResetProfile();
                onClose();
              }}
              className="px-3 py-2 rounded-lg text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              {t('Reset Semua', 'Reset All')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-[#A7F432] hover:bg-[#95dc28] text-[#0F1F16] transition-colors cursor-pointer"
            >
              {t('Simpan Perubahan', 'Save Changes')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
