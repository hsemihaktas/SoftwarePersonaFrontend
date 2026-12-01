export function readStoredBoard(storage, key, fallback, validate) {
  try {
    const raw = storage.getItem(key);
    if (raw === null) return { value: fallback, blocked: false, error: '' };
    try { return { value: validate(JSON.parse(raw)), blocked: false, error: '' }; }
    catch { return { value: fallback, blocked: true, error: 'Kayıtlı pano okunamadı. Eski verinin üzerine yazılmadı; kurtarma dosyasını indirin veya geçerli bir yedek yükleyin.' }; }
  } catch {
    return { value: fallback, blocked: true, error: 'Tarayıcı depolamasına erişilemiyor. Değişiklikler yalnızca bu oturumda kalır; JSON yedeği alın.' };
  }
}
