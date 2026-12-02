# 2장 구도 Prompt

구도 원칙 여섯 가지를 Prompt로 쓰고, 같은 Prompt를 참조 이미지 없이 네 모델에 넣었습니다. 모델마다 1장씩입니다.

| 모델 | 서비스 | 설정 |
|---|---|---|
| Seedream 5.5 | Higgsfield | 4:3, 2K |
| Nano Banana 2.1 | Higgsfield | 4:3, 2K |
| GPT Image 2.6 | Higgsfield | 4:3, 2K, 품질 high |
| Midjourney | Midjourney 웹 | V8.2, `--ar 4:3`, 4장 중 첫 장 |

※ Midjourney에는 Prompt 끝에 `--ar 4:3`만 붙였습니다.

## 가로 띠 분할 {#s1}

화면을 하늘·산·무대의 가로 띠로 나누고, 줄지어 선 인물 사이에서 한 사람만 줄을 벗어나게 둡니다.

```Prompt
Wide landscape photograph, 4:3 frame. Composition built from stacked horizontal bands: a jagged snow-capped mountain range against a clear deep blue sky fills the upper two-thirds; a vast terraced open-air stage draped in saturated red fabric fills the lower third. A single long row of small identical figures in straw hats runs along the top edge of the red stage exactly on the lower-third line, forming a strong horizontal line across the whole frame. One lone figure stands slightly below the row, off-centre, breaking the pattern and drawing the eye. Thin rustic wooden fences cross the red base as faint diagonal lines. Telephoto compression flattens the mountains and the stage into one plane. Strong red against cool blue-grey, crisp clear daylight, cinematic film still, fine grain. No text, no letters.
```

> 슬라이드: g2-c1-seedream=Seedream 5.5, g2-c1-nano=Nano Banana 2.1, g2-c1-gpt=GPT Image 2.6, g2-c1-mj=Midjourney | 가로 띠 분할

## 원근 {#s2}

카메라를 아래에서 위로 향해 탑의 선이 위쪽 한 점으로 모이게 합니다.

```Prompt
Extreme low-angle worm's-eye photograph, 4:3 frame, looking straight up at a towering golden stone pagoda-shaped tower carved with relief scenes of mountains, clouds and villages. Composition: wide-angle lens close to the base, so the massive carved base fills the bottom of the frame and every edge converges sharply upward toward a small ornamental finial at the top centre, creating strong converging lines and a dramatic sense of height. A wide dark canopy roof flares outward near the top. The structure is centred and symmetrical, surrounded by a clean, flat, deep blue sky with nothing else in frame. Warm golden sunlight on the carvings, rich texture, cinematic film still. No text, no letters.
```

> 슬라이드: g2-c2-seedream=Seedream 5.5, g2-c2-nano=Nano Banana 2.1, g2-c2-gpt=GPT Image 2.6, g2-c2-mj=Midjourney | 원근

## 여백 {#s3}

배 한 척을 화면의 10분의 1 크기로 두고 나머지는 빈 물로 채웁니다.

```Prompt
Top-down aerial drone photograph, 4:3 frame, looking straight down at a vast calm lake of dark deep-teal water. Composition: a single small wooden boat, about one tenth of the frame width, sits slightly right of centre at a diagonal angle; a handful of tiny white seagulls scattered around it and the boat's soft shadow falling on the water. More than ninety percent of the frame is empty, uniform dark teal water with only faint ripples, so the empty space dominates and isolates the boat. Minimal, quiet, low saturation, moody cinematic colour, fine grain. No text, no letters.
```

> 슬라이드: g2-c3-seedream=Seedream 5.5, g2-c3-nano=Nano Banana 2.1, g2-c3-gpt=GPT Image 2.6, g2-c3-mj=Midjourney | 여백

## 크기 대비 {#s4}

거대한 산 아래에 아주 작은 사람들을 두어 산의 크기를 보여 줍니다.

```Prompt
Telephoto landscape photograph, 4:3 frame. A massive snow-capped mountain with sharp ridges fills the upper sixty percent of the frame under a clear blue sky, with a dark forested slope below it. At the bottom of the frame, hundreds of tiny people in colourful traditional costumes stand in long neat rows along the tiers of a red open-air stage; the people are minute next to the mountain, so their size reveals the immense scale of the peak. Composition in horizontal layers: sky, mountain, forest, red tiers with rows of people. Compressed perspective, bright clear daylight, high detail, cinematic film still. No text, no letters.
```

> 슬라이드: g2-c4-seedream=Seedream 5.5, g2-c4-nano=Nano Banana 2.1, g2-c4-gpt=GPT Image 2.6, g2-c4-mj=Midjourney | 크기 대비

## 패턴과 반복 {#s5}

같은 모양의 깃발을 화면 끝까지 반복하고, 색 띠와 휘는 줄로 시선을 이끕니다.

```Prompt
Low-angle photograph looking up into hundreds of small triangular fabric bunting flags hung on many parallel strings, 4:3 frame. Composition: the flags fill the entire frame edge to edge against a clear blue sky; the strings curve and converge toward the upper right, and the flags are grouped in bands of colour - red, orange, green, blue, purple - forming rhythmic diagonal stripes. No single subject: the repeated shape is the subject, and the curving lines lead the eye across the frame. Bright sunlight behind the flags makes the fabric glow translucent. Slight wide-angle curvature, vivid colour, cinematic film still. No text, no letters.
```

> 슬라이드: g2-c5-seedream=Seedream 5.5, g2-c5-nano=Nano Banana 2.1, g2-c5-gpt=GPT Image 2.6, g2-c5-mj=Midjourney | 패턴과 반복

## 레이어 {#s6}

흐린 전경, 초점이 맞은 중경, 안개 낀 후경의 세 겹으로 깊이를 만듭니다.

```Prompt
Cinematic photograph at golden hour, 4:3 frame, composed in three depth layers. Foreground: the back and shoulder of a person in a beige knit beanie and padded jacket, heavily out of focus, filling the left third of the frame. Midground: a young man in a light grey hooded puffer jacket sitting on a hillside, in sharp focus, placed on the right third and looking left across the view. Background: a hazy city in a valley with tall buildings and several mountain ridges fading into warm atmospheric haze under a pale peach sky. Shallow depth of field, 85mm lens, soft warm backlight, muted tones, fine film grain. No text, no letters.
```

> 슬라이드: g2-c6-seedream=Seedream 5.5, g2-c6-nano=Nano Banana 2.1, g2-c6-gpt=GPT Image 2.6, g2-c6-mj=Midjourney | 레이어
