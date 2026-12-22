import { useCallback, useEffect, useRef, useState } from 'react';
import badwords from 'indonesian-badwords';
import supabase, { WISH_TABLE } from '../lib/supabaseClient';

// Batas maksimum harus sama dengan constraint di setup_supabase.sql.
export const NAME_MIN = 3;
export const NAME_MAX = 60;
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 500;
const LIST_LIMIT = 100;

export const ATTENDANCE = {
  hadir: 'Hadir',
  tidak_hadir: 'Berhalangan',
};

// Database lama belum punya kolom attendance sampai setup_supabase.sql dijalankan ulang.
const isMissingColumn = (error) => ['PGRST204', '42703'].includes(error?.code);

export const wishDateFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

// censor() mencocokkan kata utuh, jadi nama seperti "Babinsa" tidak ikut tertolak.
const isRude = (text) => badwords.censor(text) !== text;

function validate(name, message, attendance, needsAttendance) {
  if (name.length < NAME_MIN) {
    return { field: 'name', text: `Nama minimal ${NAME_MIN} karakter.` };
  }
  if (isRude(name)) {
    return { field: 'name', text: 'Mohon gunakan nama yang sopan.' };
  }
  if (needsAttendance && !attendance) {
    return { field: 'attendance', text: 'Mohon pilih konfirmasi kehadiran.' };
  }
  if (message.length < MESSAGE_MIN) {
    return { field: 'message', text: `Ucapan minimal ${MESSAGE_MIN} karakter.` };
  }
  return null;
}

// Ucapan hanya tampil bila Supabase sudah dikonfigurasi.
export const wishesEnabled = Boolean(supabase);

/** Muat, validasi, dan kirim ucapan. Dipakai semua desain undangan. */
export default function useWishes(defaultName) {
  const [wishes, setWishes] = useState([]);
  const [listStatus, setListStatus] = useState('loading');
  const [name, setName] = useState(defaultName);
  const [message, setMessage] = useState('');
  const [attendance, setAttendance] = useState('');
  const [hasAttendance, setHasAttendance] = useState(true);
  const columnMissingRef = useRef(false);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const sendingRef = useRef(false);
  const requestRef = useRef(0);
  const listRef = useRef(null);

  const loadWishes = useCallback(async () => {
    const request = ++requestRef.current;
    const select = (columns) =>
      supabase
        .from(WISH_TABLE)
        .select(columns)
        .order('created_at', { ascending: false })
        .limit(LIST_LIMIT);

    const columns = 'id, name, message, created_at';
    let { data, error } = await select(
      columnMissingRef.current ? columns : `${columns}, attendance`
    );
    if (isMissingColumn(error)) {
      // Sembunyikan pilihan kehadiran agar tamu tidak mengira jawabannya tersimpan.
      columnMissingRef.current = true;
      setHasAttendance(false);
      ({ data, error } = await select(columns));
    }

    // Abaikan jawaban lama yang datang terlambat.
    if (request !== requestRef.current) return;

    if (error) {
      console.error('Gagal memuat ucapan:', error);
      // Daftar yang sudah tampil jangan diganti dengan pesan gagal.
      setListStatus((status) => (status === 'ready' ? status : 'error'));
      return;
    }

    setWishes(data);
    setListStatus('ready');
  }, []);

  useEffect(() => {
    loadWishes();
  }, [loadWishes]);

  const retry = () => {
    setListStatus('loading');
    loadWishes();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sendingRef.current) return;

    const cleanName = name.trim();
    const cleanMessage = message.trim();
    const invalid = validate(cleanName, cleanMessage, attendance, hasAttendance);
    if (invalid) {
      setFeedback({ type: 'error', ...invalid });
      return;
    }

    sendingRef.current = true;
    setSending(true);
    setFeedback(null);

    const row = {
      name: cleanName,
      message: badwords.censor(cleanMessage),
      // Kolom color wajib di skema lama, tapi tidak lagi ditampilkan.
      color: '#3E4A38',
    };
    const insert = (values) => supabase.from(WISH_TABLE).insert([values]);

    let attendanceSaved = hasAttendance;
    let { error } = await insert(hasAttendance ? { ...row, attendance } : row);
    if (isMissingColumn(error)) {
      attendanceSaved = false;
      columnMissingRef.current = true;
      setHasAttendance(false);
      ({ error } = await insert(row));
    }

    sendingRef.current = false;
    setSending(false);

    if (error) {
      console.error('Gagal mengirim ucapan:', error);
      setFeedback({
        type: 'error',
        text: 'Ucapan belum terkirim. Periksa koneksi Anda, lalu coba lagi.',
      });
      return;
    }

    setMessage('');
    setAttendance('');
    let success = 'Terima kasih, ucapan Anda sudah terkirim.';
    if (hasAttendance && !attendanceSaved) {
      success += ' Konfirmasi kehadiran belum tercatat, mohon sampaikan langsung kepada mempelai.';
    }
    setFeedback({ type: 'success', text: success });
    await loadWishes();
    listRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fieldProps = (field) =>
    feedback?.field === field
      ? { 'aria-invalid': true, 'aria-describedby': 'ucapan-status' }
      : {};

  return {
    wishes,
    listStatus,
    retry,
    name,
    setName,
    message,
    setMessage,
    attendance,
    setAttendance,
    hasAttendance,
    sending,
    feedback,
    fieldProps,
    handleSubmit,
    listRef,
  };
}
