import { Injectable } from '@angular/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { LANGUAGES, LangCode } from './languages';

/** Reads words aloud (native TTS on Android, the browser's voice on the web). */
@Injectable({ providedIn: 'root' })
export class SpeechService {
  async speak(text: string, lang: LangCode = 'en'): Promise<void> {
    try {
      await TextToSpeech.stop();
      await TextToSpeech.speak({
        text,
        lang: LANGUAGES[lang].voice,
        rate: 0.85, // a bit slower for kids
        pitch: 1.0,
        volume: 1.0,
        category: 'ambient',
      });
    } catch (err) {
      // No voice installed for this language, or TTS unavailable; the app keeps working.
      console.warn('Text-to-speech failed', err);
    }
  }
}
