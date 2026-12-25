export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

export interface Web3FormsSubmissionPayload {
  accessKey: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  botcheck?: boolean;
  fetchFn?: typeof fetch;
}

export interface Web3FormsSubmissionResult {
  ok: boolean;
  spamBlocked?: boolean;
  errorMessage?: string;
}

/**
 * Submits a validated portfolio contact message to Web3Forms with honeypot
 * spam filtering and structured success/failure results.
 */
export async function submitWeb3FormsContact(
  payload: Web3FormsSubmissionPayload
): Promise<Web3FormsSubmissionResult> {
  if (payload.botcheck) {
    return {
      ok: false,
      spamBlocked: true,
      errorMessage: 'Automated submission rejected.',
    };
  }

  const trimmedKey = payload.accessKey.trim();
  if (!trimmedKey) {
    return {
      ok: false,
      errorMessage:
        "Email delivery isn't configured yet. Add VITE_WEB3FORMS_ACCESS_KEY or click 'Copy Draft' below.",
    };
  }

  const fetchImpl = payload.fetchFn ?? fetch;
  const trimmedName = payload.name.trim();
  const trimmedSubject = (payload.subject ?? '').trim();

  try {
    const response = await fetchImpl(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: trimmedKey,
        name: trimmedName,
        email: payload.email.trim(),
        subject: trimmedSubject || `Portfolio Contact from ${trimmedName}`,
        message: payload.message.trim(),
        from_name: 'Portfolio Contact Form',
        botcheck: false,
      }),
    });

    const data = (await response.json().catch(() => null)) as
      | { success?: boolean; message?: string }
      | null;

    if (!response.ok || !data?.success) {
      return {
        ok: false,
        errorMessage:
          data?.message ||
          "Unable to send your message right now. Please try again or use 'Copy Draft' below.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      errorMessage:
        "Unable to send your message right now. Please try again or use 'Copy Draft' below.",
    };
  }
}
