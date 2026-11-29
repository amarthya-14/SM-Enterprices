# Used by scripts/work-photos.sh.
#   strip_jpeg.py orientation <file>   prints the EXIF orientation (1 = upright, 3/6/8 = needs rotating)
#   strip_jpeg.py strip <files...>     drops every APPn segment except APP0 (JFIF) and APP2 ICC_PROFILE, and all
#                                      COM segments: removes EXIF/GPS/XMP. Rotate first, or the photo loses its
#                                      "turn me upright" tag and shows sideways.
import sys


def segments(d):
    assert d[:2] == b'\xff\xd8', 'not a JPEG'
    i = 2
    while i < len(d):
        assert d[i] == 0xFF, 'bad marker'
        m = d[i + 1]
        if m == 0xDA:  # start of scan: the rest is image data
            yield m, i, len(d)
            return
        ln = int.from_bytes(d[i + 2:i + 4], 'big')
        yield m, i, i + 2 + ln
        i += 2 + ln


def orientation(path):
    d = open(path, 'rb').read()
    for m, a, b in segments(d):
        seg = d[a:b]
        if m == 0xE1 and seg[4:10] == b'Exif\x00\x00':
            t = seg[10:]
            bo = 'little' if t[:2] == b'II' else 'big'
            ifd = int.from_bytes(t[4:8], bo)
            for k in range(int.from_bytes(t[ifd:ifd + 2], bo)):
                e = t[ifd + 2 + 12 * k: ifd + 14 + 12 * k]
                if int.from_bytes(e[:2], bo) == 0x0112:
                    return int.from_bytes(e[8:10], bo)
    return 1


def strip(path):
    d = open(path, 'rb').read()
    out = bytearray(b'\xff\xd8')
    for m, a, b in segments(d):
        seg = d[a:b]
        if 0xE1 <= m <= 0xEF and not (m == 0xE2 and seg[4:16] == b'ICC_PROFILE\x00'):
            continue
        if m == 0xFE:
            continue
        out += seg
    open(path, 'wb').write(out)


if __name__ == '__main__':
    if sys.argv[1] == 'orientation':
        print(orientation(sys.argv[2]))
    else:
        for p in sys.argv[2:]:
            strip(p)
