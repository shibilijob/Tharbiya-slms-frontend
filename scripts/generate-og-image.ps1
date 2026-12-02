Add-Type -AssemblyName System.Drawing

$frontendRoot = Split-Path -Parent $PSScriptRoot
$logoPath = Join-Path $frontendRoot "src\assets\logo.png"
$outputPath = Join-Path $frontendRoot "public\og-image.png"

$width = 1200
$height = 630

$bmp = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

# 1. Background gradient (#084C3A -> #0F6B50)
$bgRect = New-Object System.Drawing.Rectangle(0, 0, $width, $height)
$bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $bgRect,
    [System.Drawing.Color]::FromArgb(255, 8, 76, 58),
    [System.Drawing.Color]::FromArgb(255, 15, 107, 80),
    [System.Drawing.Drawing2D.LinearGradientMode]::ForwardDiagonal
)
$g.FillRectangle($bgBrush, $bgRect)
$bgBrush.Dispose()

# Subtle geometric Islamic-inspired dot pattern overlay
$dotBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(18, 255, 255, 255))
for ($x = 30; $x -lt $width; $x += 48) {
    for ($y = 30; $y -lt $height; $y += 48) {
        $g.FillEllipse($dotBrush, $x, $y, 3, 3)
    }
}
$dotBrush.Dispose()

# 2. Helper for rounded rectangles
function New-RoundedRectPath {
    param([float]$x, [float]$y, [float]$w, [float]$h, [float]$r)
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $path.AddArc($x, $y, $d, $d, 180, 90)
    $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

# 3. Main Ivory Card Container (#FAF8F2)
$cardPath = New-RoundedRectPath -x 48 -y 48 -w 1104 -h 534 -r 32
$cardBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 250, 248, 242))
$g.FillPath($cardBrush, $cardPath)
$cardBrush.Dispose()

# Top emerald ribbon clipped inside the card's rounded corners
$g.SetClip($cardPath)
$ribbonBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 15, 107, 80))
$g.FillRectangle($ribbonBrush, 48, 48, 1104, 14)
$ribbonBrush.Dispose()
$g.ResetClip()

# Gold outer border accent (#C9A227)
$goldPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(200, 201, 162, 39), 3)
$g.DrawPath($goldPen, $cardPath)
$goldPen.Dispose()
$cardPath.Dispose()

# 4. Left Side: Circular Logo Badge with emerald + gold rings
$circleX = 104
$circleY = 175
$circleSize = 260

# Subtle shadow circle
$shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(22, 8, 76, 58))
$g.FillEllipse($shadowBrush, $circleX + 6, $circleY + 10, $circleSize, $circleSize)
$shadowBrush.Dispose()

# White logo backdrop
$whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$g.FillEllipse($whiteBrush, $circleX, $circleY, $circleSize, $circleSize)
$whiteBrush.Dispose()

# Draw Logo clipped cleanly to inner circle
if (Test-Path $logoPath) {
    $logoImg = [System.Drawing.Image]::FromFile($logoPath)
    $clipPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $clipPath.AddEllipse($circleX + 12, $circleY + 12, $circleSize - 24, $circleSize - 24)
    $g.SetClip($clipPath)
    $pad = 16
    $g.DrawImage($logoImg, $circleX + $pad, $circleY + $pad, $circleSize - (2 * $pad), $circleSize - (2 * $pad))
    $g.ResetClip()
    $clipPath.Dispose()
    $logoImg.Dispose()
}

# Emerald ring (drawn on top for crisp edge)
$emeraldPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 15, 107, 80), 6)
$g.DrawEllipse($emeraldPen, $circleX, $circleY, $circleSize, $circleSize)
$emeraldPen.Dispose()

# Inner gold ring
$innerGoldPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(220, 201, 162, 39), 2)
$g.DrawEllipse($innerGoldPen, $circleX + 10, $circleY + 10, $circleSize - 20, $circleSize - 20)
$innerGoldPen.Dispose()

# 5. Right Side Typography
$textX = 416
$maxTextW = 684

# Eyebrow badge pill (measured width)
$pillText = "DARUNNAJATH MADRASA • MUNDAMBRA, KERALA"
$pillFont = New-Object System.Drawing.Font("Segoe UI", 13, [System.Drawing.FontStyle]::Bold)
$pillSz = $g.MeasureString($pillText, $pillFont)
$pillW = [float]($pillSz.Width + 40)
$pillPath = New-RoundedRectPath -x $textX -y 114 -w $pillW -h 38 -r 19
$pillBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 221, 237, 229))
$g.FillPath($pillBrush, $pillPath)
$pillBrush.Dispose()
$pillPath.Dispose()

$pillTextBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 8, 76, 58))
$g.DrawString($pillText, $pillFont, $pillTextBrush, $textX + 20, 121)
$pillFont.Dispose()
$pillTextBrush.Dispose()

# Main Title
$titleFont = New-Object System.Drawing.Font("Segoe UI", 48, [System.Drawing.FontStyle]::Bold)
$darkTextBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 31, 41, 51))
$g.DrawString("Tharbiyah SLMS", $titleFont, $darkTextBrush, $textX - 3, 168)
$titleFont.Dispose()
$darkTextBrush.Dispose()

# Subtitle in Emerald
$subFont = New-Object System.Drawing.Font("Segoe UI", 22, [System.Drawing.FontStyle]::Bold)
$emeraldBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 15, 107, 80))
$g.DrawString("Student Learning Management System", $subFont, $emeraldBrush, $textX, 246)
$subFont.Dispose()
$emeraldBrush.Dispose()

# Divider accent bar
$barBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 201, 162, 39))
$g.FillRectangle($barBrush, $textX, 298, 96, 5)
$barBrush.Dispose()

# Description lines
$descFont = New-Object System.Drawing.Font("Segoe UI", 17, [System.Drawing.FontStyle]::Regular)
$mutedBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 71, 84, 103))
$descRect = New-Object System.Drawing.RectangleF($textX, 320, $maxTextW, 90)
$g.DrawString("Connecting Parents, Muallims & Madrasa Management for holistic Islamic education, Quran & Hifz tracking, attendance, and academic progress.", $descFont, $mutedBrush, $descRect)
$descFont.Dispose()
$mutedBrush.Dispose()

# Feature Pills Row
$features = @("Academic Marks", "Quran & Hifz", "Attendance", "Practical & Adab")
$fx = $textX
$fy = 428
$chipFont = New-Object System.Drawing.Font("Segoe UI", 12, [System.Drawing.FontStyle]::Bold)
$chipTextBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 8, 76, 58))
$chipBorderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 187, 220, 208), 1.5)
$chipBgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)

foreach ($feat in $features) {
    $sz = $g.MeasureString($feat, $chipFont)
    $cw = [float]($sz.Width + 28)
    $ch = 36
    $cPath = New-RoundedRectPath -x $fx -y $fy -w $cw -h $ch -r 10
    $g.FillPath($chipBgBrush, $cPath)
    $g.DrawPath($chipBorderPen, $cPath)
    $cPath.Dispose()
    $g.DrawString($feat, $chipFont, $chipTextBrush, $fx + 14, $fy + 7)
    $fx += $cw + 12
}

$chipFont.Dispose()
$chipTextBrush.Dispose()
$chipBorderPen.Dispose()
$chipBgBrush.Dispose()

# Footer domain bar inside card
$footerFont = New-Object System.Drawing.Font("Segoe UI", 13, [System.Drawing.FontStyle]::Bold)
$footerBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 15, 107, 80))
$g.DrawString("https://darunnajath.online", $footerFont, $footerBrush, $textX, 502)
$footerFont.Dispose()
$footerBrush.Dispose()

$g.Dispose()
$bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()

Write-Host "Generated OG Image at $outputPath ($width x $height)"
