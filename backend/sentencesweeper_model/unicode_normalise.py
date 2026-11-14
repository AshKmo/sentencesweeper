from unicodedata import normalize

anti_confusables = {}

with open("sentencesweeper_model/confusables-letters.txt", encoding="utf-8") as f:
  for line in f:
    if line.strip() == "" or line[0] == "#": continue
    after_hash = line.split("# ")[1]
    anti_confusables[after_hash[2]] = after_hash[6]

def unicode_normalise(text):
  # transform characters into a consistent format that have the same appearance and meaning when printed
  nfkc_normlised = normalize("NFKC", text)

  # use a modified version of the Unicode confusables table to interpret Unicode confusables
  confusables_removed = ""
  for c in nfkc_normlised:
    if c in anti_confusables:
      confusables_removed += anti_confusables[c]
    else:
      confusables_removed += c

  # remove zero-width characters by enforcing the ASCII character encoding
  # note that this can result in non-English or non-standard characters being stripped from the text
  zero_width_removed = confusables_removed.encode("ascii", "ignore").decode("ascii")

  return zero_width_removed