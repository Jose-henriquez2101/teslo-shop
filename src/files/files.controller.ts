import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile, UseInterceptors, BadRequestException, Res } from '@nestjs/common';
import { FilesService } from './files.service';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { fileFilter } from './helpers/fileFilter.helper';
import { fileNamer } from './helpers/fileNamer.helper';
import type { Response } from 'express';


@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService,
    private readonly configService: ConfigService,
  ) {}

  @Get('product/:imageName')
  findProductImage(@Param('imageName') imageName: string, @Res() res: Response) {
    const path = `RUTA_ESTATICA_PRODUCTO/${imageName}`;
    res.sendFile(path);
  }
  @Post('product')
  @UseInterceptors( FileInterceptor('file', {
    fileFilter: fileFilter,
    storage: diskStorage({
      destination: './static/products',
      filename: fileNamer,
    })
  }) )
  uploadProductImage(@UploadedFile() file: Express.Multer.File) {
    if ( !file ) {
      throw new BadRequestException('Make sure that the file is an image');
    }
    const secureUrl = `${ this.configService.get('HOST_API') }/files/product/${ file.filename }`;
    return {
      secureUrl
    }
  }
}