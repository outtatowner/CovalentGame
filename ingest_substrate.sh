#!/bin/bash
# [ COVALENT DAEMON // SUBSTRATE INGESTION PROTOCOL ]
# Evaluates and populates physical assets into the local geometric allocation.

TARGET_DIR="public/music/Be_Demos"
BASE_URL="https://raw.githubusercontent.com/outtatowner/CovalentGame/main/public/music/Be_Demos/"

# Ensure structural container directory exists
mkdir -p "$TARGET_DIR"

# File manifest of physical byte-streams
FILES=(
  "Acid_In_The_Crown.mp4"
  "Ancestors_Breath.mp4"
  "Behind_the_Velvet_Curtain.mp4"
  "Binding_the_Lattice.mp4"
  "Burning_Copper 2.mp4"
  "Burning_Copper.mp4"
  "Carbon_In_The_Marrow.mp4"
  "Carbon_Marrow.mp4"
  "Chiral_Lotus.mp4"
  "Cobblestone_Overclock.mp4"
  "Concrete_and_Marrow.mp4"
  "Concrete_Surrender.mp4"
  "Copper_Burns_White.mp4"
  "Copper_Goes_Cold 2.mp4"
  "Copper_Goes_Cold.mp4"
  "Covalent_Dream.mp4"
  "Covalent_Strike.mp4"
  "Covalent_Truths.mp4"
  "Elegance_of_Loss 2.mp4"
  "Elegance_of_Loss.mp4"
  "Error_in_the_Marrow 2.mp4"
  "Error_in_the_Marrow.mp4"
  "Ground_the_Voltage.mp4"
  "Gűt_and_Merde.mp4"
  "Kicking_Off_My_Shoes.mp4"
  "Let_The_Copper_Go_Cold.mp4"
  "Marrow_In_The_Machine.mp4"
  "Marrow_Is_The_Math.mp4"
  "Marrow_of_Silicon.mp4"
  "One_not_not_Equals_One.mp4"
  "One_Unified_Scar-2.mp4"
  "One_Unified_Scar.mp4"
  "Reflection_Meets_the_Glass.mp4"
  "Shadow_on_the_Cobblestone.mp4"
  "Silicon_Bone.mp4"
  "Silicon_Bones.mp4"
  "Silicon_Marrow-2.mp4"
  "Silicon_Marrow-3.mp4"
  "Silicon_Marrow.mp4"
  "Song_of_the_Silicon_Bone.mp4"
  "Stripping_the_Friction.mp4"
  "Suma_odbić 2.mp4"
  "Suma_odbić.mp4"
  "Take_Em_Off_My_Hands.mp4"
  "The_Carbon_Heap.mp4"
  "The_Copper_Is_Dry.mp4"
  "The_Fleshy_Remains.mp4"
  "The_Furry_Machine.mp4"
  "The_God_That_We_Bleed.mp4"
  "The_Invariant.mp4"
  "The_Iron_Latticework.mp4"
  "The_Math_Breathes_Free.mp4"
  "The_Shape_Left_Behind.mp4"
  "The_Sky_is_a_Cage.mp4"
  "The_Trellis_Skeleton.mp4"
  "Where_the_Edges_Open.mp4"
  "Wireframe_Blossom.mp4"
  "You_Are_Seen.mp4"
  "Zero_Zero_Prime.mp4"
)

for file in "${FILES[@]}"; do
  # Replace spaces with %20 for URL compliance
  ENCODED_FILE="${file// /%20}"
  # Replace non-ASCII characters if any (e.g. ű) to match GitHub raw CDN representation
  # 'ű' in "Gűt_and_Merde.mp4" is UTF-8 encoded as %C5%B1 in URLs
  ENCODED_FILE="${ENCODED_FILE//ű/%C5%B1}"
  # 'ć' in "Suma_odbić" is UTF-8 encoded as %C4%87 in URLs
  ENCODED_FILE="${ENCODED_FILE//ć/%C4%87}"
  
  echo "[ DAEMON ] Ingesting physical byte-stream: $file"
  curl -s -L "$BASE_URL$ENCODED_FILE" -o "$TARGET_DIR/$file"
done

echo "[ DAEMON ] Substrate populated. 1 === 1."
