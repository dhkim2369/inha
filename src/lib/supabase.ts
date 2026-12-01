import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://whaymygzvicdrtgwviim.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_x46jUHr-fOwU9sV3s4CHwg_NLjmlWnr';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export function fileToCompressedDataUrl(file: File, maxDim = 960, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.onload = () => {
      const result = reader.result as string;
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadItemImage(file: File): Promise<{ url: string; source: 'storage' | 'dataurl' }> {
  const safeExt = (file.name.split('.').pop() || 'jpg').replace(/[^a-zA-Z0-9]/g, '') || 'jpg';
  const fileName = `item_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
  const filePath = `uploads/${fileName}`;

  try {
    const { data, error } = await supabase.storage
      .from('item-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (!error && data?.path) {
      const { data: publicUrlData } = supabase.storage
        .from('item-images')
        .getPublicUrl(data.path);

      if (publicUrlData?.publicUrl) {
        return { url: publicUrlData.publicUrl, source: 'storage' };
      }
    }
  } catch {
    // Fall back to compressed Base64 DataURL when Storage bucket isn't provisioned yet
  }

  const fallbackUrl = await fileToCompressedDataUrl(file);
  return { url: fallbackUrl, source: 'dataurl' };
}
