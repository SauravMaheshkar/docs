declare module "*.scss" {
  const content: string;
  export default content;
}

// micromorph ships these types, but its package.json "exports" hides them
declare module "micromorph" {
  export default function micromorph(from: Node, to: Node): Promise<void>;
}
