declare module 'mammoth' {
  interface ExtractRawTextOptions {
    buffer?: Buffer;
    path?: string;
    arrayBuffer?: ArrayBuffer;
  }

  interface ExtractRawTextResult {
    value: string;
    messages: Array<{
      type: string;
      message: string;
    }>;
  }

  interface ConvertToHtmlOptions extends ExtractRawTextOptions {
    styleMap?: string[];
    includeDefaultStyleMap?: boolean;
    convertImage?: {
      img: (image: { contentType: string; read: () => Promise<Buffer> }) => Promise<{ src: string }>;
    };
  }

  interface ConvertToHtmlResult {
    value: string;
    messages: Array<{
      type: string;
      message: string;
    }>;
  }

  export function extractRawText(options: ExtractRawTextOptions): Promise<ExtractRawTextResult>;
  export function convertToHtml(options: ConvertToHtmlOptions): Promise<ConvertToHtmlResult>;
}
