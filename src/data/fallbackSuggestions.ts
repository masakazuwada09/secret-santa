import { AiSuggestion, BudgetCap } from '../types';

export function getCuratedFallbackSuggestions(
  recipientName: string,
  maxBudget: BudgetCap,
  hobbies: string[]
): AiSuggestion[] {
  const h1 = hobbies[0] || 'Cozy evenings';
  const h2 = hobbies[1] || 'Everyday craft';
  const h3 = hobbies[2] || 'Small rituals';

  const poolByBudget: Record<BudgetCap, AiSuggestion[]> = {
    5: [
      {
        title: 'Japanese Yuzu Hard Candies Tin',
        estimatedPrice: 4.5,
        whyItFits: `A bright, nostalgic citrus treat ${recipientName} can pocket while enjoying ${h1.toLowerCase()}.`,
        category: 'Nostalgic Treat',
        searchQuery: 'japanese yuzu hard candy pocket tin',
      },
      {
        title: 'Solid Brass Page-Anchor Paperclip',
        estimatedPrice: 4.25,
        whyItFits: `Keeps recipe cards, field notes, or ${h2.toLowerCase()} guides pinned flat without creasing.`,
        category: 'Desk & Travel',
        searchQuery: 'brass book page clip minimalist',
      },
      {
        title: 'Spiced Cardamom Lip & Cuticle Balm',
        estimatedPrice: 4.95,
        whyItFits: `Warm winter spice comfort sized cleanly for any coat pocket during ${h3.toLowerCase()}.`,
        category: 'Cozy Essential',
        searchQuery: 'cardamom beeswax lip balm tube',
      },
      {
        title: 'Micro Carabiner Silicone Cord Wrap',
        estimatedPrice: 3.95,
        whyItFits: `A clever little organizer that tames charging cables on ${h1.toLowerCase()} outings.`,
        category: 'Clever Gadget',
        searchQuery: 'silicone magnetic cable tie organizer',
      },
      {
        title: 'Vintage Botanical Die-Cut Sticker Pack',
        estimatedPrice: 4.75,
        whyItFits: `Adds tactile charm to thermoses, notebooks, or ${h2.toLowerCase()} gear.`,
        category: 'Hobby Gem',
        searchQuery: 'vintage botanical vinyl sticker pack',
      },
    ],
    10: [
      {
        title: 'Pocket Folding Stainless Steel Scissors',
        estimatedPrice: 8.95,
        whyItFits: `TSA-friendly micro snips handy for ${h1.toLowerCase()} prep and loose threads alike.`,
        category: 'Clever Gadget',
        searchQuery: 'compact folding travel scissors stainless',
      },
      {
        title: 'Salted Brown Butter Caramels (8-Piece Box)',
        estimatedPrice: 9.5,
        whyItFits: `Rich, nostalgic confectionary warmth tailored for ${recipientName}'s sweet tooth.`,
        category: 'Nostalgic Treat',
        searchQuery: 'artisan salted brown butter caramels box',
      },
      {
        title: 'Cedar & Clove Travel Candle Tin',
        estimatedPrice: 9.0,
        whyItFits: `Brings instant hearth ambiance to desk sessions or winding down after ${h2.toLowerCase()}.`,
        category: 'Cozy Essential',
        searchQuery: 'cedarwood clove travel tin candle',
      },
      {
        title: 'Grid-Ruled Waterproof Pocket Notebook',
        estimatedPrice: 7.5,
        whyItFits: `Built to capture quick sketches, measurements, and notes around ${h3.toLowerCase()}.`,
        category: 'Desk & Travel',
        searchQuery: 'waterproof pocket dot grid notebook',
      },
      {
        title: 'Anodized Aluminum Micro Pill & Tea Stash Capsule',
        estimatedPrice: 8.5,
        whyItFits: `Keeps loose mints, SD cards, or small ${h1.toLowerCase()} essentials bone-dry on a keyring.`,
        category: 'Hobby Gem',
        searchQuery: 'waterproof aluminum keychain capsule',
      },
    ],
    15: [
      {
        title: 'Knurled Brass Pocket Pen with Gel Refill',
        estimatedPrice: 14.0,
        whyItFits: `Develops a warm patina over time and makes jotting ${h2.toLowerCase()} notes feel effortless.`,
        category: 'Desk & Travel',
        searchQuery: 'mini solid brass pocket pen',
      },
      {
        title: 'Hand-Blended Masala Chai Tin (Loose Leaf)',
        estimatedPrice: 12.5,
        whyItFits: `Whole cardamom pods and black tea for cozy afternoons immersed in ${h1.toLowerCase()}.`,
        category: 'Cozy Essential',
        searchQuery: 'loose leaf masala chai spice tin',
      },
      {
        title: 'Magnetic Wristband & Micro Bit Driver',
        estimatedPrice: 13.5,
        whyItFits: `A weirdly satisfying pocket tool for quick fixes during ${h3.toLowerCase()} projects.`,
        category: 'Clever Gadget',
        searchQuery: 'mini precision ratcheting screwdriver bit set',
      },
      {
        title: 'Single-Origin Dark Chocolate & Sea Salt Bars (3pk)',
        estimatedPrice: 14.5,
        whyItFits: `Elevated nostalgic indulgence sized neatly to tuck right into the stocking toe.`,
        category: 'Nostalgic Treat',
        searchQuery: 'single origin mini dark chocolate bar trio',
      },
      {
        title: 'Enamel Pin & Micro Cleaning Brush Duo',
        estimatedPrice: 11.5,
        whyItFits: `A thoughtful keepsake and practical care tool tailored to ${h1.toLowerCase()}.`,
        category: 'Hobby Gem',
        searchQuery: 'soft bristle detail brush wood handle',
      },
    ],
    20: [
      {
        title: 'Rechargeable Warm-Amber Clip Reading Light',
        estimatedPrice: 18.5,
        whyItFits: `Zero-blue-light evening beam ideal for late-night ${h2.toLowerCase()} or quiet reading.`,
        category: 'Clever Gadget',
        searchQuery: 'amber warm clip book light rechargeable',
      },
      {
        title: 'Merino Wool Ribbed Crew Socks',
        estimatedPrice: 19.0,
        whyItFits: `Breathable hearth-side warmth that stays comfortable from ${h1.toLowerCase()} mornings to night.`,
        category: 'Cozy Essential',
        searchQuery: 'merino wool ribbed crew socks warm',
      },
      {
        title: 'Artisanal Smoked Chili & Honey Drizzle Jar (Mini)',
        estimatedPrice: 16.5,
        whyItFits: `A punchy pantry treat that elevates snacks and ${h3.toLowerCase()} break time.`,
        category: 'Nostalgic Treat',
        searchQuery: 'mini hot honey jar gift size',
      },
      {
        title: 'Waxed Canvas Roll-Up Cable & Tool Pouch',
        estimatedPrice: 19.5,
        whyItFits: `Keeps cords, pens, and small ${h1.toLowerCase()} tools neatly organized in any bag.`,
        category: 'Desk & Travel',
        searchQuery: 'waxed canvas mini tool organizer pouch',
      },
      {
        title: 'Solid Cedar & Brass Pocket Comb or Brush',
        estimatedPrice: 17.0,
        whyItFits: `Tactile heirloom craftsmanship ${recipientName} will reach for every single day.`,
        category: 'Hobby Gem',
        searchQuery: 'cedar wood brass pocket craft brush',
      },
    ],
  };

  const tier: 5 | 10 | 15 | 20 =
    maxBudget <= 5 ? 5 : maxBudget <= 10 ? 10 : maxBudget <= 15 ? 15 : 20;
  const baseList = poolByBudget[tier] || poolByBudget[15];

  return baseList.map((item) => ({
    ...item,
    estimatedPrice:
      item.estimatedPrice > maxBudget
        ? Math.max(1, Math.round(maxBudget * 0.9 * 100) / 100)
        : item.estimatedPrice,
  }));
}
