import { insforge } from '../lib/insforge';

const BUCKET_NAME = 'game-assets';

/**
 * Upload a file to game-assets bucket
 * @param {File|Blob} file - File to upload
 * @param {string} path - Path in the bucket (e.g., 'tanks/tank1.png')
 * @returns {Promise<string>} Public URL of the uploaded file
 */
export async function uploadAsset(file, path) {
  try {
    const { data, error } = await insforge.storage
      .from(BUCKET_NAME)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: true // Overwrite if exists
      });

    if (error) throw error;

    // Get public URL
    const { data: urlData } = insforge.storage
      .from(BUCKET_NAME)
      .getPublicUrl(path);

    return urlData.publicUrl;
  } catch (error) {
    console.error(`Error uploading asset ${path}:`, error);
    throw error;
  }
}

/**
 * Upload multiple assets
 * @param {Array<{file: File|Blob, path: string}>} assets - Array of assets to upload
 * @returns {Promise<Array<{path: string, url: string}>>}
 */
export async function uploadAssets(assets) {
  const uploadPromises = assets.map(async ({ file, path }) => {
    try {
      const url = await uploadAsset(file, path);
      return { path, url, success: true };
    } catch (error) {
      console.error(`Failed to upload ${path}:`, error);
      return { path, url: null, success: false, error };
    }
  });

  return Promise.all(uploadPromises);
}

/**
 * Upload tank images from public folder
 * @returns {Promise<Array>} Upload results
 */
export async function uploadTankImages() {
  const tankImages = ['tank1.png', 'tank2.png', 'tank3.png', 'tank4.png'];
  const results = [];

  for (const imageName of tankImages) {
    try {
      // Fetch image from public folder
      const response = await fetch(`/tanks/${imageName}`);
      if (!response.ok) {
        console.warn(`Could not fetch ${imageName} from public folder`);
        continue;
      }

      const blob = await response.blob();
      const path = `tanks/${imageName}`;
      
      const url = await uploadAsset(blob, path);
      results.push({ path, url, success: true });
      console.log(`✓ Uploaded ${path} -> ${url}`);
    } catch (error) {
      console.error(`Failed to upload ${imageName}:`, error);
      results.push({ path: `tanks/${imageName}`, success: false, error });
    }
  }

  return results;
}

/**
 * Upload tank icon
 * @returns {Promise<{path: string, url: string}|null>}
 */
export async function uploadTankIcon() {
  try {
    const response = await fetch('/tank-icon.svg');
    if (!response.ok) {
      console.warn('Could not fetch tank-icon.svg');
      return null;
    }

    const blob = await response.blob();
    const path = 'tank-icon.svg';
    const url = await uploadAsset(blob, path);
    
    console.log(`✓ Uploaded ${path} -> ${url}`);
    return { path, url };
  } catch (error) {
    console.error('Failed to upload tank icon:', error);
    return null;
  }
}

/**
 * Capture canvas as image and upload to storage
 * @param {HTMLCanvasElement|string} canvas - Canvas element or canvas selector
 * @param {string} gameId - Game ID for naming
 * @param {string} type - Type of screenshot ('gameplay', 'final', 'winner')
 * @returns {Promise<string>} Public URL of uploaded screenshot
 */
export async function captureAndUploadScreenshot(canvas, gameId, type = 'gameplay') {
  try {
    let canvasElement;
    
    if (typeof canvas === 'string') {
      canvasElement = document.querySelector(canvas);
    } else {
      canvasElement = canvas;
    }

    if (!canvasElement) {
      throw new Error('Canvas element not found');
    }

    // Convert canvas to blob
    const blob = await new Promise((resolve, reject) => {
      canvasElement.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to convert canvas to blob'));
        }
      }, 'image/png');
    });

    // Generate path with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const path = `screenshots/${gameId}/${type}-${timestamp}.png`;

    const url = await uploadAsset(blob, path);
    console.log(`✓ Screenshot uploaded: ${path} -> ${url}`);
    
    return url;
  } catch (error) {
    console.error('Error capturing and uploading screenshot:', error);
    throw error;
  }
}

/**
 * Upload game replay data as JSON
 * @param {Object} replayData - Game replay data
 * @param {string} gameId - Game ID
 * @returns {Promise<string>} Public URL of uploaded replay
 */
export async function uploadReplayData(replayData, gameId) {
  try {
    const jsonString = JSON.stringify(replayData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const path = `replays/${gameId}/replay-${timestamp}.json`;

    const url = await uploadAsset(blob, path);
    console.log(`✓ Replay data uploaded: ${path} -> ${url}`);
    
    return url;
  } catch (error) {
    console.error('Error uploading replay data:', error);
    throw error;
  }
}

/**
 * Get public URL for an asset
 * @param {string} path - Path in the bucket
 * @returns {string} Public URL
 */
export function getAssetUrl(path) {
  const { data } = insforge.storage
    .from(BUCKET_NAME)
    .getPublicUrl(path);
  
  return data.publicUrl;
}

/**
 * Initialize and upload all game assets
 * Call this once when the app starts
 */
export async function initializeAssets() {
  console.log('📦 Initializing game assets in storage...');
  
  try {
    // Upload tank images
    const tankResults = await uploadTankImages();
    const tankSuccess = tankResults.filter(r => r.success).length;
    console.log(`✓ Uploaded ${tankSuccess}/${tankResults.length} tank images`);

    // Upload tank icon
    const iconResult = await uploadTankIcon();
    if (iconResult) {
      console.log('✓ Tank icon uploaded');
    }

    return {
      success: true,
      tankImages: tankResults,
      icon: iconResult
    };
  } catch (error) {
    console.error('Error initializing assets:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

