export type Board = {
  name: string;
  size: string;

  litres: number;

  energy: {
    min: number;
    ideal: number;
    max: number;
  };

  paddle: number;

  performance: number;

  ideal: {
    spots: string[];
  };
};

export const boards: Board[] = [
  {
    name: 'DWS Tri Fish',
    size: "6'8",

    litres: 45.1,

    energy: {
      min: 15,
      ideal: 24,
      max: 35,
    },

    paddle: 10,

    performance: 4,

    ideal: {
      spots: [
        'Bondi',
        'Bronte',
        'Tamarama',
        'Maroubra',
        'The Alley',
        'Elouera',
        'Wanda',
        'Greenhills',
        'Narrabeen',
      ],
    },
  },

  {
    name: 'CI Fishbeard',
    size: "5'7",

    litres: 27.7,

    energy: {
      min: 20,
      ideal: 34,
      max: 45,
    },

    paddle: 6,

    performance: 8,

    ideal: {
      spots: [
        'Bondi',
        'Bronte',
        'Tamarama',
        'Maroubra',
        'The Alley',
        'Elouera',
        'Wanda',
        'Greenhills',
        'Narrabeen',
      ],
    },
  },

  {
    name: 'CI OG Flyer',
    size: "5'8",

    litres: 26.4,

    energy: {
      min: 32,
      ideal: 48,
      max: 65,
    },

    paddle: 5,

    performance: 10,

    ideal: {
      spots: [
        'Bondi',
        'Bronte',
        'Tamarama',
        'Maroubra',
        'Cronulla Point',
        'Sandshoes Reef',
        'Long Reef',
        'The Alley',
        'Elouera',
        'Wanda',
        'Greenhills',
        'Dee Why Point',
        'Narrabeen',
      ],
    },
  },

  {
    name: 'CI Girabbit',
    size: "5'10",

    litres: 28,

    energy: {
      min: 55,
      ideal: 75,
      max: 100,
    },

    paddle: 8,

    performance: 10,

    ideal: {
      spots: ['Cronulla Point', 'Sandshoes Reef', 'Long Reef', 'Dee Why Point'],
    },
  },
];
