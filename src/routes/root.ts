import {
  FastifyPluginAsyncTypebox,
  Type,
} from "@fastify/type-provider-typebox";

const root: FastifyPluginAsyncTypebox = async (fastify): Promise<void> => {
  fastify.route({
    method: "GET",
    url: "/:shortID",
    schema: {
      params: Type.Object({
        shortID: Type.String(),
      }),
    },
    handler: async (req, reply) => {
      try {
        const { shortID } = req.params;

        // Retrieve the data from DB
        const res = await fastify.prisma.urlMapping.findUnique({
          where: {
            shortUrl: shortID,
          },
        });

        if (!res) {
          reply.code(404).send({ message: "Not found" });
          return;
        }

        // Increment the count on every click
        await fastify.prisma.urlMapping.update({
          where: {
            id: res.id,
          },
          data: {
            clicks: { increment: 1 },
          },
        });

        // Redirection
        return reply.redirect(res.originalUrl, 302);
      } catch (error) {
        // custom error response message
        const resMessage = {
          status: 500,
          message: "Something Went wrong",
          error: error,
        };
        console.log(error);
        reply.code(500).send({ resMessage });
      }
    },
  });
};

export default root;
