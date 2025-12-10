import {
  FastifyPluginAsyncTypebox,
  Type,
} from "@fastify/type-provider-typebox";
import { nanoid } from "nanoid";

const postShortUrl: FastifyPluginAsyncTypebox = async (
  fastify,
): Promise<void> => {
  fastify.route({
    method: "POST",
    url: "/",
    schema: {
      body: Type.Object({
        originalUrl: Type.String(),
      }),
      response: {
        "2xx": Type.Object({
          generatedShortUrl: Type.String(),
          resMessage: Type.Object({
            status: Type.Number(),
            message: Type.String(),
          }),
        }),
        "4xx": Type.Object({
          resMessage: Type.Object({
            status: Type.Number(),
            message: Type.String(),
          }),
        }),
        "5xx": Type.Object({
          resMessage: Type.Object({
            status: Type.Number(),
            message: Type.String(),
          }),
        }),
      },
    },
    handler: async (req, reply) => {
      try {
        // extract the data from request body
        const { originalUrl } = req.body;

        const checkUnique = await fastify.prisma.urlMapping.findUnique({
          where: {
            originalUrl: originalUrl,
          },
        });

        // check if any short url has already generated against the same url
        if (checkUnique) {
          const resMessage = {
            status: 409,
            message:
              "Cannot create duplicate short URL. Resource already exists.",
          };
          return reply.code(409).send({ resMessage });
        }

        // generate a ramdom id
        const id = nanoid(6);

        // store the url in db
        const { shortUrl } = await fastify.prisma.urlMapping.create({
          data: {
            originalUrl,
            shortUrl: id,
          },
        });

        const protocol = req.protocol;
        const hostName = req.headers.host;
        const generatedShortUrl = `${protocol}://${hostName}/${shortUrl}`;
        // custom response message
        const resMessage = {
          status: 200,
          message: "Successfullly generated",
        };

        reply.code(200).send({ generatedShortUrl, resMessage });
      } catch (error) {
        console.log(error);
        // custom error response message
        const resMessage = {
          status: 500,
          message: "Failed to generate",
        };
        return reply.code(500).send({ resMessage });
      }
    },
  });
};

export default postShortUrl;
