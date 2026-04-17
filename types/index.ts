export type DesignData = {
  id: string;
  title: string;
  canvasData: object;
  thumbnailUrl: string | null;
  phoneModel: string;
  published: boolean;
  price: number | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type SaveDesignPayload = {
  title: string;
  canvasData: object;
  thumbnailUrl?: string;
  phoneModel: string;
};
