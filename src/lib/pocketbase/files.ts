import pb from '@/lib/pocketbase/client'

/** URL de um ficheiro guardado numa coleção do PocketBase. */
export function filesUrl(
  collection: string,
  recordId: string,
  filename: string,
  opts?: { thumb?: string },
): string {
  return pb.files.getURL({ collectionId: collection, collectionName: collection }, filename, opts)
}

export { pb }
