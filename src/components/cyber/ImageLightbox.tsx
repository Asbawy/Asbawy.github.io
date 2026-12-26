import * as Dialog from "@radix-ui/react-dialog";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";

const FULL = { width: "100%", height: "100%" };

/** A picture on black, as big as the window. The wheel, two fingers or the buttons make it bigger. */
export function ImageLightbox({
  src,
  alt,
  onClose,
}: {
  src: string | null;
  alt: string;
  onClose: () => void;
}) {
  return (
    <Dialog.Root open={src !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="on-ink fixed inset-0 z-50 flex flex-col focus:outline-none"
        >
          <Dialog.Title className="sr-only">{alt}</Dialog.Title>
          {src && (
            <TransformWrapper
              minScale={1}
              maxScale={6}
              centerOnInit
              doubleClick={{ mode: "toggle" }}
            >
              {({ zoomIn, zoomOut }) => (
                <>
                  <div className="flex items-center justify-end gap-2 px-5 py-4">
                    <button type="button" onClick={() => zoomOut()} className="pill pill-line">
                      Smaller
                    </button>
                    <button type="button" onClick={() => zoomIn()} className="pill pill-line">
                      Bigger
                    </button>
                    <Dialog.Close className="pill bg-foreground text-background">
                      Close
                    </Dialog.Close>
                  </div>
                  <div className="min-h-0 flex-1">
                    <TransformComponent wrapperStyle={FULL} contentStyle={FULL}>
                      <div
                        className="flex h-full w-full cursor-grab items-center justify-center px-4 pb-4 active:cursor-grabbing"
                        onClick={(e) => e.target === e.currentTarget && onClose()}
                      >
                        <img
                          src={src}
                          alt={alt}
                          draggable={false}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    </TransformComponent>
                  </div>
                </>
              )}
            </TransformWrapper>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
