import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMediaTable1773200000000 implements MigrationInterface {
  name = 'CreateMediaTable1773200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."media_mediatype_enum" AS ENUM('image', 'video', 'audio', 'document', 'other')`,
    );
    await queryRunner.query(
      `CREATE TABLE "media" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "fileName" character varying(255) NOT NULL,
        "filePath" character varying(1000) NOT NULL,
        "url" character varying(1000) NOT NULL,
        "mimeType" character varying(255) NOT NULL,
        "mediaType" "public"."media_mediatype_enum" NOT NULL DEFAULT 'other',
        "size" bigint NOT NULL DEFAULT '0',
        "title" character varying(255),
        "altText" character varying(255),
        "caption" character varying(500),
        "description" text,
        "width" integer,
        "height" integer,
        "folder" character varying(255),
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "deletedAt" TIMESTAMP,
        "uploadedById" integer,
        CONSTRAINT "PK_media" PRIMARY KEY ("id")
      )`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_media_mediaType" ON "media" ("mediaType")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_media_folder" ON "media" ("folder")`,
    );
    await queryRunner.query(
      `ALTER TABLE "media" ADD CONSTRAINT "FK_media_uploadedBy" FOREIGN KEY ("uploadedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "media" DROP CONSTRAINT "FK_media_uploadedBy"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_media_folder"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_media_mediaType"`);
    await queryRunner.query(`DROP TABLE "media"`);
    await queryRunner.query(`DROP TYPE "public"."media_mediatype_enum"`);
  }
}
