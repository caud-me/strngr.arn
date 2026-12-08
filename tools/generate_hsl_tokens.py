# usage: run with python to print lightness-matched white-and-brown hsl tokens for ui.css
BROWN_HUE = 28
BROWN_SATURATION = 28

LIGHT_THEME_HEX = [
  ('--ui-background', '#ededed'),
  ('--ui-content', '#151515'),
  ('--ui-neutral', '#808080'),
  ('--ui-card', '#dbdbdb')
]

DARK_THEME_HEX = [
  ('--ui-background', '#000000'),
  ('--ui-content', '#ededed'),
  ('--ui-neutral', '#808080'),
  ('--ui-card', '#151515')
]


# params: hex_code (required)
def hex_to_lightness(hex_code):
  clean_hex = hex_code.lstrip('#')
  red_hex = clean_hex[0:2]
  green_hex = clean_hex[2:4]
  blue_hex = clean_hex[4:6]

  red_int = int(red_hex, 16)
  green_int = int(green_hex, 16)
  blue_int = int(blue_hex, 16)

  red_norm = red_int / 255.0
  green_norm = green_int / 255.0
  blue_norm = blue_int / 255.0

  channel_max = max(red_norm, green_norm, blue_norm)
  channel_min = min(red_norm, green_norm, blue_norm)
  lightness_sum = channel_max + channel_min
  lightness_ratio = lightness_sum / 2.0
  lightness_pct = round(lightness_ratio * 100)
  return lightness_pct


# params: token_name (required), hex_code (required), hue (required), saturation (required)
def format_hsl_token(token_name, hex_code, hue, saturation):
  lightness = hex_to_lightness(hex_code)
  hue_str = str(hue)
  sat_str = str(saturation)
  light_str = str(lightness)
  line = '  ' + token_name + ': hsl(' + hue_str + ', ' + sat_str + '%, ' + light_str + '%);'
  return line


# params: selector (required), token_pairs (required)
def print_theme_block(selector, token_pairs):
  header = selector + ' {'
  print(header)

  for pair in token_pairs:
    token_name = pair[0]
    hex_code = pair[1]
    token_line = format_hsl_token(token_name, hex_code, BROWN_HUE, BROWN_SATURATION)
    print(token_line)

  print('}')


# params: none
def main():
  print_theme_block(':root', LIGHT_THEME_HEX)
  print('')
  print_theme_block('.dark', DARK_THEME_HEX)


if __name__ == '__main__':
  main()
