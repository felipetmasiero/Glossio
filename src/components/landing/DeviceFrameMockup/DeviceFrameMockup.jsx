import "./DeviceFrameMockup.css";

// A real screenshot of the app (captured at a 390px phone viewport, see
// public/screenshots/) inside a light phone outline. The image carries its
// own alt text; the caption names the feature it shows.
export function DeviceFrameMockup({ label, src, alt }) {

    return (

        <figure className="device-frame-mockup">

            <div className="device-frame-mockup__frame">
                <img
                    className="device-frame-mockup__screen"
                    src={src}
                    alt={alt}
                    width="520"
                    height="1125"
                    loading="lazy"
                    decoding="async"
                />
            </div>

            <figcaption className="device-frame-mockup__label text-mono-label">{label}</figcaption>

        </figure>

    );

}
