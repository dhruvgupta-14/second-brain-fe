import { useEffect } from "react";

interface EmbedProps {
  type: 'image' | 'youtube' | 'tweet' | 'instagram' | 'doc' | 'note' | 'upload',
  link?: string,
  content?: string
}

export default function Embed(props: EmbedProps) {
  useEffect(() => {
    //@ts-ignore
    if (props.type === 'tweet' && window.twttr) {
      //@ts-ignore
      window.twttr.widgets.load();
    }
    //@ts-ignore
    if (props.type === 'instagram' && window.instgrm) {
      //@ts-ignore
      window.instgrm.Embeds.process();
    }
  }, [props.type]);

  // Consistent container dimensions across all types
  const containerClass = "w-full h-[280px] sm:h-[320px] md:h-[360px] lg:h-[400px] flex justify-center items-center bg-gray-50 rounded-lg overflow-hidden";

  if (props.type === "image") {
    return (
      <div className={containerClass}>
        <img
          src={props.link}
          alt=""
          className="max-w-full max-h-full object-contain rounded"
        />
      </div>
    );
  }

  if (props.type === "tweet") {
    return (
      <div className={containerClass}>
        <div className="w-full h-full max-w-lg mx-auto p-2 sm:p-4 overflow-hidden">
          <div className="w-full h-full overflow-y-auto">
            <blockquote className="twitter-tweet" data-theme="light" data-width="100%">
              <a href={props.link} target="_blank" rel="noopener noreferrer"></a>
            </blockquote>
          </div>
        </div>
      </div>
    );
  }

  if (props.type === "instagram") {
    return (
      <div className={containerClass}>
        <div className="w-full h-full max-w-lg mx-auto p-2 sm:p-4 overflow-hidden">
          <div className="w-full h-full overflow-y-auto">
            <blockquote
              className="instagram-media"
              data-instgrm-permalink={props.link}
              data-instgrm-version="14"
            ></blockquote>
          </div>
        </div>
      </div>
    );
  }

  if (props.type === "youtube") {
    const embedLink = `https://www.youtube.com/embed/${props.link?.split('/').pop()?.split('?')[0]}`
    
    return (
      <div className={containerClass}>
        <div className="relative w-full h-full bg-gray-900 rounded overflow-hidden">
          <iframe
            className="absolute inset-0 w-full h-full border-0"
            title="YouTube video player"
            aria-label="YouTube video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            src={embedLink}
          />
          
          {/* Transparent overlay to redirect */}
          <div
            onClick={() => window.open(props.link, '_blank')}
            className="absolute inset-0 z-10 cursor-pointer opacity-0 hover:opacity-10 bg-white transition-opacity"
            title="Open in YouTube"
          />
        </div>
      </div>
    );
  }

  if (props.type === "doc") {
    return (
      <div className={containerClass}>
        <div className="text-center">
          <div className="text-4xl sm:text-5xl md:text-6xl mb-3 sm:mb-4">📄</div>
          <div className="text-base sm:text-lg font-semibold text-gray-800 mb-2">Document</div>
          <a
            href={props.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:text-blue-700 underline break-all text-xs sm:text-sm px-3 py-2 sm:px-4 sm:py-2 bg-blue-50 rounded-lg inline-block transition-colors"
          >
            Open Document
          </a>
          <div className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500">
            Click to view the document
          </div>
        </div>
      </div>
    );
  }

  if (props.type === "note") {
    return (
      <div className={containerClass}>
        <div className="w-full h-full bg-yellow-50 border border-yellow-200 rounded p-3 sm:p-4 overflow-hidden flex flex-col">
          <div className="flex items-center mb-2 sm:mb-3 flex-shrink-0">
            <div className="text-yellow-600 text-xl sm:text-2xl mr-2">📝</div>
            <div className="text-base sm:text-lg font-semibold text-gray-800">Note</div>
          </div>
          <div className="text-gray-700 whitespace-pre-wrap text-xs sm:text-sm leading-relaxed overflow-y-auto flex-1">
            {props.content || "No content available"}
          </div>
        </div>
      </div>
    );
  }

  if (props.type === "upload") {
    const isImage = props.link?.match(/\.(jpg|jpeg|png|gif|webp)$/i);
    const isPDF = props.link?.match(/\.pdf$/i);

    return (
      <div className={containerClass}>
        <div className="text-center h-full flex flex-col justify-center">
          {isImage ? (
            <div className="flex-1 flex items-center justify-center mb-2">
              <img
                src={props.link}
                alt="Uploaded Image"
                className="max-w-full max-h-full object-contain rounded shadow-md"
              />
            </div>
          ) : isPDF ? (
            <div className="flex-1 flex items-center justify-center mb-2">
              <iframe
                src={props.link}
                className="w-full h-full border rounded"
                title="PDF Preview"
              />
            </div>
          ) : (
            <div className="text-4xl sm:text-5xl md:text-6xl mb-3 sm:mb-4">📁</div>
          )}

          <div className="flex-shrink-0">
            <div className="text-base sm:text-lg font-semibold text-gray-800 mb-2">Uploaded File</div>
            <a
              href={props.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-700 underline break-all text-xs sm:text-sm px-3 py-2 sm:px-4 sm:py-2 bg-blue-50 rounded-lg inline-block transition-colors"
            >
              Open File
            </a>
            <div className="mt-2 text-xs sm:text-sm text-gray-500">
              Click to view the uploaded file
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Fallback for unknown types
  return (
    <div className={containerClass}>
      <div className="text-center">
        <div className="text-4xl sm:text-5xl md:text-6xl mb-3 sm:mb-4 text-gray-400">❓</div>
        <div className="text-base sm:text-lg font-semibold text-gray-800 mb-2">Unknown Content Type</div>
        <div className="text-xs sm:text-sm text-gray-500">
          Content type "{props.type}" is not supported
        </div>
      </div>
    </div>
  );
}