/* Print Album projects (previously the `projects` array inside printalbum.html). */

export interface PrintProject {
  id: string;
  title: string;
  category: string;
  description: string;
  featured?: boolean;
  /** Width / height of the cover, used by the justified-row gallery. */
  aspectRatio: number;
  images: string[];
}

export const PRINT_PROJECTS: PrintProject[] = [
  {
    "id": "project-1",
    "title": "Zlade",
    "category": "Grooming",
    "description": "Five campaign images for Zlade grooming products, in two treatments. A light set places the devices among poolside and travel props in soft daylight. A dark set stages the bottles and a trimmer on black sand and under water droplets, lit to bring out their surface and form.",
    "featured": true,
    "aspectRatio": 2.33,
    "images": [
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Zlade/11.png?updatedAt=1783513857260",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Zlade/5.png",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Zlade/7.png",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Zlade/8.png",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Zlade/6.png?updatedAt=1783525136871"
    ]
  },
  {
    "id": "project-8",
    "title": "Dot & Key",
    "category": "Skincare",
    "description": "Three campaign images for Dot & Key sun care. One is a still life of the range in a straw beach bag on sand. Two are portraits, in which a model holds the product to the camera against warm studio colour and open sky.",
    "featured": true,
    "aspectRatio": 0.8,
    "images": [
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Dot%20&%20Key/10515238-fdec-4a88-8ecd-ffcef3a5eadd.JPG?updatedAt=1784389349017",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Dot%20&%20Key/cc8134ce-3885-4671-9197-fb5bc4694693.JPG?updatedAt=1784389348237",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Dot%20&%20Key/hf_20260225_192508_24987b5c-45f2-430f-a659-ce377b43ba38.JPEG?updatedAt=1784389349501"
    ]
  },
  {
    "id": "project-3",
    "title": "Porter",
    "category": "Delivery",
    "description": "Three campaign images for Porter that show the service through the people who carry it out. A parcel is sealed with Porter tape, a uniform and work gloves carry the mark, and a courier balances a leaning stack of Porter boxes. The uniform, tape, labels and boxes hold the brand's blue in every frame.",
    "featured": true,
    "aspectRatio": 0.8,
    "images": [
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Porter/11.png?updatedAt=1783525203490",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Porter/10.png?updatedAt=1783525203309",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Porter/12.png?updatedAt=1783525202054"
    ]
  },
  {
    "id": "project-4",
    "title": "Visa",
    "category": "Cards",
    "description": "Five campaign images for Visa cards. A football stadium's pitch becomes a card at full scale, and a supporter holds a club card beside his shirt. A Gold card lies on tiger stripe. A Platinum card rests on a car's centre console and is held to the camera by a man in a black suit.",
    "featured": true,
    "aspectRatio": 2.33,
    "images": [
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Visa/212221.png?updatedAt=1783514163848",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Visa/visa1.png?updatedAt=1783525383204",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Visa/15.png?updatedAt=1783537581123",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Visa/16.png?updatedAt=1783537581053",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Visa/visa4.png?updatedAt=1783544356080"
    ]
  },
  {
    "id": "project-5",
    "title": "Comet",
    "category": "Shoes",
    "description": "Four campaign images for Comet sneakers. Two show a brown pair worn by a figure seated in an office chair against a plain studio wall. One sets a white and yellow pair on a gingham picnic cloth, and one is an overhead view of two colourways side by side.",
    "featured": true,
    "aspectRatio": 2.33,
    "images": [
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Comet/10.png?updatedAt=1783513871971",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Comet/2.png?updatedAt=1783514672985",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Comet/3.png?updatedAt=1783514673418",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Comet/1.png?updatedAt=1783514673680"
    ]
  },
  {
    "id": "project-6",
    "title": "Volkswagen Taigun",
    "category": "Car",
    "description": "Three detail studies of the Volkswagen Taigun in olive green: the badge and grille and an alloy wheel under studio light, and the line of the bonnet in daylight. Each frame keeps to a single part of the car, so that paint, metal and reflection carry the image.",
    "aspectRatio": 2.33,
    "images": [
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Volkswagon%20Taigun/hf_20260711_180154_abe9bd6c-02f9-4458-83ad-d405b29509e1.png?updatedAt=1784389999938",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Volkswagon%20Taigun/hf_20260711_175607_87c650d5-f2e7-46da-aaf8-1fafe3e3639f.png?updatedAt=1784390000259",
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Volkswagon%20Taigun/hf_20260711_185629_d992f8f7-386e-408d-b0b0-30e5b9dd0bbb.png?updatedAt=1784389996289"
    ]
  },
  {
    "id": "project-7",
    "title": "Yonex",
    "category": "Sports",
    "description": "A key visual for a Yonex racquet bag. The white bag is set on white geometric plinths under hard directional light, so that shadow does the work of colour, and the frame carries the line \"The ultimate performance. Precisely defined.\"",
    "aspectRatio": 0.8,
    "images": [
      "https://ik.imagekit.io/mkzeqs9lt/For-Website-Synkyn/Prints/Yonex/yonext.png?updatedAt=1784389326671"
    ]
  }
];
