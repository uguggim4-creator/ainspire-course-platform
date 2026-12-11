# 2장 구도 Prompt

같은 Prompt를 넣어도 구도를 잡는 방식은 모델마다 다릅니다. 이번 장에서는 여섯 가지 구도를 네 모델로 만들어 비교합니다. 모델마다 무엇을 잘하는지 직접 보고, 원하는 장면에 맞는 모델을 고르실 수 있도록 준비했습니다.

| 모델 | 서비스 | 설정 |
|---|---|---|
| Seedream 5.5 | Higgsfield | 4:3, 2K |
| Nano Banana 2.1 | Higgsfield | 4:3, 2K |
| GPT Image 2.6 | Higgsfield | 4:3, 2K, 품질 high |
| Midjourney | Midjourney 웹 | V8.2, `--ar 4:3`, 4장 중 첫 장 |

※ 참조 이미지 없이 같은 Prompt만 넣었고, Midjourney에는 끝에 `--ar 4:3`을 붙였습니다.

## 가로 띠 분할 {#s1}

화면을 하늘·산·무대의 가로 띠로 나누고, 줄지어 선 인물 사이에서 한 사람만 줄을 벗어나게 둡니다.

```Prompt
Wide landscape photograph, 4:3 frame. Composition built from stacked horizontal bands: a jagged snow-capped mountain range against a clear deep blue sky fills the upper two-thirds; a vast terraced open-air stage draped in saturated red fabric fills the lower third. A single long row of small identical figures in straw hats runs along the top edge of the red stage exactly on the lower-third line, forming a strong horizontal line across the whole frame. One lone figure stands slightly below the row, off-centre, breaking the pattern and drawing the eye. Thin rustic wooden fences cross the red base as faint diagonal lines. Telephoto compression flattens the mountains and the stage into one plane. Strong red against cool blue-grey, crisp clear daylight, cinematic film still, fine grain. No text, no letters.
```

```한글 번역
가로로 넓은 풍경 사진, 4:3 화면. 가로 띠를 층층이 쌓아 구도를 만든다. 맑고 짙은 파란 하늘을 배경으로 들쭉날쭉한 설산 능선이 화면 위쪽 3분의 2를 채우고, 선명한 붉은 천을 덮은 거대한 계단식 야외 무대가 아래쪽 3분의 1을 채운다. 밀짚모자를 쓴 똑같은 작은 인물들이 붉은 무대 윗가장자리를 따라 아래 3분의 1 선 위에 정확히 한 줄로 서서, 화면 전체를 가로지르는 강한 가로선을 만든다. 한 사람만 그 줄보다 조금 아래, 중앙에서 비켜 서서 패턴을 깨고 시선을 끈다. 붉은 바닥에는 낡은 나무 울타리가 옅은 대각선으로 지나간다. 망원 압축으로 산과 무대가 한 평면처럼 붙어 보인다. 차가운 청회색에 맞선 강한 빨강, 맑고 선명한 낮의 빛, 영화 스틸, 고운 입자. 글자 없음.
```

> 슬라이드: g2-c1-seedream=Seedream 5.5, g2-c1-nano=Nano Banana 2.1, g2-c1-gpt=GPT Image 2.6, g2-c1-mj=Midjourney

## 원근 {#s2}

카메라를 아래에서 위로 향해 탑의 선이 위쪽 한 점으로 모이게 합니다.

```Prompt
Extreme low-angle worm's-eye photograph, 4:3 frame, looking straight up at a towering golden stone pagoda-shaped tower carved with relief scenes of mountains, clouds and villages. Composition: wide-angle lens close to the base, so the massive carved base fills the bottom of the frame and every edge converges sharply upward toward a small ornamental finial at the top centre, creating strong converging lines and a dramatic sense of height. A wide dark canopy roof flares outward near the top. The structure is centred and symmetrical, surrounded by a clean, flat, deep blue sky with nothing else in frame. Warm golden sunlight on the carvings, rich texture, cinematic film still. No text, no letters.
```

```한글 번역
아래에서 바로 위를 올려다본 극단적인 로우 앵글(웜즈 아이) 사진, 4:3 화면. 산과 구름, 마을이 돋을새김으로 새겨진 금빛 석조 탑을 올려다본다. 구도: 광각 렌즈를 탑 아래에 바짝 붙여, 거대한 조각 기단이 화면 아래를 채우고 모든 모서리가 맨 위 가운데의 작은 장식 꼭대기로 날카롭게 모이며 강한 수렴선과 높이감을 만든다. 꼭대기 근처에서 넓고 어두운 지붕 차양이 바깥으로 펼쳐진다. 탑은 가운데에 좌우 대칭으로 놓이고, 둘레는 다른 것 없이 깨끗하고 짙은 파란 하늘뿐이다. 조각 위로 따뜻한 금빛 햇빛, 풍부한 질감, 영화 스틸. 글자 없음.
```

> 슬라이드: g2-c2-seedream=Seedream 5.5, g2-c2-nano=Nano Banana 2.1, g2-c2-gpt=GPT Image 2.6, g2-c2-mj=Midjourney

## 여백 {#s3}

배 한 척을 화면의 10분의 1 크기로 두고 나머지는 빈 물로 채웁니다.

```Prompt
Top-down aerial drone photograph, 4:3 frame, looking straight down at a vast calm lake of dark deep-teal water. Composition: a single small wooden boat, about one tenth of the frame width, sits slightly right of centre at a diagonal angle; a handful of tiny white seagulls scattered around it and the boat's soft shadow falling on the water. More than ninety percent of the frame is empty, uniform dark teal water with only faint ripples, so the empty space dominates and isolates the boat. Minimal, quiet, low saturation, moody cinematic colour, fine grain. No text, no letters.
```

```한글 번역
바로 위에서 내려다본 드론 항공 사진, 4:3 화면. 짙은 청록빛 물이 잔잔한 넓은 호수를 수직으로 내려다본다. 구도: 화면 폭의 10분의 1 정도 되는 작은 나무배 한 척이 중앙에서 조금 오른쪽에 비스듬히 떠 있고, 작은 흰 갈매기 몇 마리가 주변에 흩어져 있으며 배의 부드러운 그림자가 물 위에 진다. 화면의 90% 이상은 옅은 물결만 있는 고른 청록빛 빈 물이라, 빈 공간이 화면을 지배하며 배를 홀로 떨어뜨린다. 미니멀하고 고요함, 낮은 채도, 무드 있는 영화 색감, 고운 입자. 글자 없음.
```

> 슬라이드: g2-c3-seedream=Seedream 5.5, g2-c3-nano=Nano Banana 2.1, g2-c3-gpt=GPT Image 2.6, g2-c3-mj=Midjourney

## 크기 대비 {#s4}

거대한 산 아래에 아주 작은 사람들을 두어 산의 크기를 보여 줍니다.

```Prompt
Telephoto landscape photograph, 4:3 frame. A massive snow-capped mountain with sharp ridges fills the upper sixty percent of the frame under a clear blue sky, with a dark forested slope below it. At the bottom of the frame, hundreds of tiny people in colourful traditional costumes stand in long neat rows along the tiers of a red open-air stage; the people are minute next to the mountain, so their size reveals the immense scale of the peak. Composition in horizontal layers: sky, mountain, forest, red tiers with rows of people. Compressed perspective, bright clear daylight, high detail, cinematic film still. No text, no letters.
```

```한글 번역
망원 풍경 사진, 4:3 화면. 날카로운 능선의 거대한 설산이 맑은 파란 하늘 아래 화면 위쪽 60%를 채우고, 그 아래로 짙은 숲 비탈이 이어진다. 화면 맨 아래에는 화려한 전통 의상을 입은 수백 명의 아주 작은 사람들이 붉은 야외 무대 계단을 따라 길고 가지런한 줄로 서 있다. 산에 비해 사람들이 아주 작아, 그 크기로 봉우리의 거대함이 드러난다. 하늘, 산, 숲, 사람들이 줄지어 선 붉은 계단으로 이어지는 가로 층 구도. 압축된 원근, 맑고 밝은 낮의 빛, 높은 디테일, 영화 스틸. 글자 없음.
```

> 슬라이드: g2-c4-seedream=Seedream 5.5, g2-c4-nano=Nano Banana 2.1, g2-c4-gpt=GPT Image 2.6, g2-c4-mj=Midjourney

## 패턴과 반복 {#s5}

같은 모양의 깃발을 화면 끝까지 반복하고, 색 띠와 휘는 줄로 시선을 이끕니다.

```Prompt
Low-angle photograph looking up into hundreds of small triangular fabric bunting flags hung on many parallel strings, 4:3 frame. Composition: the flags fill the entire frame edge to edge against a clear blue sky; the strings curve and converge toward the upper right, and the flags are grouped in bands of colour - red, orange, green, blue, purple - forming rhythmic diagonal stripes. No single subject: the repeated shape is the subject, and the curving lines lead the eye across the frame. Bright sunlight behind the flags makes the fabric glow translucent. Slight wide-angle curvature, vivid colour, cinematic film still. No text, no letters.
```

```한글 번역
평행한 여러 줄에 매달린 수백 개의 작은 삼각 천 깃발을 아래에서 올려다본 로우 앵글 사진, 4:3 화면. 구도: 깃발이 맑은 파란 하늘을 배경으로 화면 끝에서 끝까지 가득 차고, 줄은 오른쪽 위로 휘며 모인다. 깃발은 빨강, 주황, 초록, 파랑, 보라의 색 띠로 묶여 리듬감 있는 대각선 줄무늬를 만든다. 주인공이 따로 없이 반복되는 모양 자체가 주제이고, 휘어지는 줄이 시선을 화면 너머로 이끈다. 깃발 뒤에서 비치는 밝은 햇빛에 천이 반투명하게 빛난다. 약간의 광각 휘어짐, 선명한 색, 영화 스틸. 글자 없음.
```

> 슬라이드: g2-c5-seedream=Seedream 5.5, g2-c5-nano=Nano Banana 2.1, g2-c5-gpt=GPT Image 2.6, g2-c5-mj=Midjourney

## 레이어 {#s6}

흐린 전경, 초점이 맞은 중경, 안개 낀 후경의 세 겹으로 깊이를 만듭니다.

```Prompt
Cinematic photograph at golden hour, 4:3 frame, composed in three depth layers. Foreground: the back and shoulder of a person in a beige knit beanie and padded jacket, heavily out of focus, filling the left third of the frame. Midground: a young man in a light grey hooded puffer jacket sitting on a hillside, in sharp focus, placed on the right third and looking left across the view. Background: a hazy city in a valley with tall buildings and several mountain ridges fading into warm atmospheric haze under a pale peach sky. Shallow depth of field, 85mm lens, soft warm backlight, muted tones, fine film grain. No text, no letters.
```

```한글 번역
골든아워의 영화 같은 사진, 4:3 화면, 세 겹의 깊이로 구성. 전경: 베이지색 니트 비니와 패딩 재킷을 입은 사람의 뒷모습과 어깨가 크게 흐려진 채 화면 왼쪽 3분의 1을 채운다. 중경: 밝은 회색 후드 패딩을 입은 젊은 남자가 언덕에 앉아 있고, 초점이 선명하게 맞은 채 오른쪽 3분의 1에 놓여 왼쪽 풍경을 바라본다. 후경: 높은 건물이 있는 골짜기의 도시와 여러 겹의 산 능선이 연한 복숭아빛 하늘 아래 따뜻한 대기 안개 속으로 흐려진다. 얕은 피사계 심도, 85mm 렌즈, 부드럽고 따뜻한 역광, 차분한 톤, 고운 필름 입자. 글자 없음.
```

> 슬라이드: g2-c6-seedream=Seedream 5.5, g2-c6-nano=Nano Banana 2.1, g2-c6-gpt=GPT Image 2.6, g2-c6-mj=Midjourney
