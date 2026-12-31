const messages = { found: "No comments. Let the name carry the meaning." };

export const noComments = { create, meta: { messages, schema: [], type: "suggestion" } };

function create(context) {
  return { Program: () => context.sourceCode.getAllComments().forEach(({ loc }) => context.report({ loc, messageId: "found" })) };
}
