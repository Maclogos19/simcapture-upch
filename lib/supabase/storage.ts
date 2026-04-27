import { createClient } from "@/lib/supabase/auth";

const BUCKET = "recordings";

export async function uploadRecording(
  blob: Blob,
  path: string
): Promise<{ publicUrl: string | null; error: string | null }> {
  try {
    const supabase = createClient();

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, blob, {
        contentType: blob.type || "video/webm",
        upsert: true,
      });

    if (uploadError) {
      return { publicUrl: null, error: uploadError.message };
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

    return { publicUrl: data.publicUrl, error: null };
  } catch (err) {
    return {
      publicUrl: null,
      error: err instanceof Error ? err.message : "Error al subir video",
    };
  }
}

export function generateRecordingPath(userId: string, recordingId: string): string {
  const timestamp = Date.now();
  return `${userId}/${recordingId}/${timestamp}.webm`;
}
