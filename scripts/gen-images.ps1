$apiKey = $env:OPENAI_API_KEY   # set via: $env:OPENAI_API_KEY = "sk-proj-..."
$headers = @{
    "Authorization" = "Bearer $apiKey"
    "Content-Type"  = "application/json"
}
$outDir = "C:\Users\User\Desktop\centurion-next\public\images"

function Gen($prompt, $file, $size = "1024x1024") {
    Write-Host "Generating $file ..."
    $body = @{
        model   = "dall-e-3"
        prompt  = $prompt
        n       = 1
        size    = $size
        quality = "hd"
    } | ConvertTo-Json -Depth 5

    try {
        $res = Invoke-RestMethod -Uri "https://api.openai.com/v1/images/generations" `
            -Method Post -Headers $headers -Body $body -TimeoutSec 120
        $url = $res.data[0].url
        Invoke-WebRequest -Uri $url -OutFile "$outDir\$file" -TimeoutSec 60
        Write-Host "  OK -> $file"
    } catch {
        Write-Host "  ERROR: $_"
    }
}

# Hero right panel (portrait)
Gen "Ultra-cinematic dark editorial photograph. A powerful silhouette of an ambitious entrepreneur standing in a sleek minimalist dark office overlooking a city at night. Single dramatic warm golden side-light casts deep Rembrandt shadows. The mood is aspirational, focused, unstoppable. Deep black tones, amber-gold highlights, fine grain film texture, no text, photorealistic, high-end fashion editorial quality." "hero-visual.jpg" "1024x1792"

# Statement section portrait
Gen "Dark editorial portrait photograph. A confident, composed entrepreneur in a minimal dark environment, photographed from a low dramatic angle. Warm amber key light from above-right, deep blacks, subtle bokeh background, powerful authoritative composition, no text, photorealistic, high-end commercial photography, aspirational and intense." "stmt-visual.jpg" "1024x1792"

# Marketing category
Gen "Dark cinematic editorial photograph. Abstract visualization of digital marketing: glowing data streams and connection nodes floating in deep space, warm amber and gold luminous particles against pure black background, dynamic flow patterns, futuristic and energetic, no text, ultra-high contrast, fine film grain, editorial quality." "cat-marketing.jpg" "1024x1024"

# Funnels category
Gen "Dark cinematic editorial photograph. Abstract geometric funnel form made of golden light particles descending through darkness, multiple layers converging toward a single bright point at the bottom, deep space black background, warm gold and amber color palette, minimal and powerful composition, no text, high contrast." "cat-funnels.jpg" "1024x1024"

# Business category
Gen "Dark cinematic aerial photograph. Aerial night view of a major city skyline, warm golden street lights forming perfect grid patterns, deep black sky, minimal clouds, ultra-sharp long exposure quality, aspirational and powerful, sense of scale and ambition, no text, photorealistic." "cat-business.jpg" "1024x1024"

# Content category
Gen "Dark editorial studio photograph. Professional cinema camera on a carbon fiber tripod in a completely dark studio, single dramatic warm amber key light illuminating only the lens and body, deep black background, dramatic side shadows, bokeh background elements, minimal creative atmosphere, no text, photorealistic, high contrast." "cat-content.jpg" "1024x1024"

# Mindset category
Gen "Dark cinematic landscape photograph. A lone human silhouette standing on a mountain peak at night, vast Milky Way galaxy visible above, warm golden light glowing on the horizon, feeling of infinite possibility and inner strength, dramatic scale contrast, cinematic composition, no text, photorealistic, aspirational." "cat-mindset.jpg" "1024x1024"

Write-Host "`nAll done."
