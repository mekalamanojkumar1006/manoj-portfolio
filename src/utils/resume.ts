export interface ResumeDownloadResult {
  ok: boolean;
  method: 'blob' | 'fallback';
}

export const downloadFormattedResume = async (): Promise<ResumeDownloadResult> => {
  try {
    const response = await fetch('/Mekala_Manoj_Kumar_Resume.pdf');
    if (!response.ok) {
      throw new Error(`Failed to fetch resume: ${response.statusText}`);
    }
    const blob = await response.blob();
    if (blob.size === 0) {
      throw new Error('Fetched resume file is empty');
    }

    const blobUrl = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = 'Mekala_Manoj_Kumar_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Revoke the Object URL after a brief delay
    setTimeout(() => {
      window.URL.revokeObjectURL(blobUrl);
    }, 1500);

    return { ok: true, method: 'blob' };
  } catch (error) {
    console.error('Resume download error:', error);
    // Fallback: direct link trigger
    const fallbackLink = document.createElement('a');
    fallbackLink.href = '/Mekala_Manoj_Kumar_Resume.pdf';
    fallbackLink.download = 'Mekala_Manoj_Kumar_Resume.pdf';
    document.body.appendChild(fallbackLink);
    fallbackLink.click();
    document.body.removeChild(fallbackLink);

    return { ok: false, method: 'fallback' };
  }
};
