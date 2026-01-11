import { BadRequestException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { isValidObjectId, Model } from 'mongoose';
import { Pokemon } from './entities/pokemon.entity';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class PokemonService {

  constructor(
    @InjectModel(Pokemon.name)
    private readonly pokemonModel: Model<Pokemon>
  ){}

  async create(createPokemonDto: CreatePokemonDto) {
    createPokemonDto.name = createPokemonDto.name.toLocaleLowerCase();
    try {
        const pokemon = await this.pokemonModel.create( createPokemonDto )
        return pokemon;
    } catch (error) {
      this.handleExceptions( error )
      // console.log(error);
    }


  }

  findAll() {
    return `This action returns all pokemon`;
  }

  async findOne(term: string) {
     
    let pokemon: Pokemon | null = null;

    if( !isNaN(+term) ) {
      const no = Number(term)
      pokemon = await this.pokemonModel.findOne ( { no } )
    }

    //MongoID
    if ( !pokemon && isValidObjectId(term)) {
      pokemon = await this.pokemonModel.findById( term )
    }

    //name 
    if( !pokemon ) {
      pokemon = await this.pokemonModel.findOne ({ name: term.toLocaleLowerCase().trim()})
    }

    if( !pokemon ) throw new NotFoundException(`Pokemo with id, name or no  "${ term }" not found`)
    return pokemon;

  }

   async update(term: string, updatePokemonDto: UpdatePokemonDto) {
    const pokemon = await this.findOne ( term );
    if( updatePokemonDto.name )
      updatePokemonDto.name = updatePokemonDto.name.toLocaleLowerCase();
    try {
      await pokemon.updateOne( updatePokemonDto )
      return { ...pokemon.toJSON(), ...updatePokemonDto };
    } catch (error) {
      this.handleExceptions( error )
    }
  }

  async remove(id: string) {
    // const pokemon = await this.findOne( id );
    // await pokemon.deleteOne();
    // return { id };
    // const result = await this.pokemonModel.findByIdAndDelete( id );
    const { deletedCount} = await this.pokemonModel.deleteOne({ _id: id}) //Hacerlo con deleteMany es como hacer Delete from tabla
    if( deletedCount === 0 ){
      throw new BadRequestException(`Pokemon with id "${ id }" not found `)
    }
    return;
  }

  private handleExceptions ( error:any ){
    if ( error.code === 11000) {
      throw new BadRequestException(`Pokemon exists in db ${ JSON.stringify( error.ketValue )}`);
   }
    console.log(error);
    throw new InternalServerErrorException( `Cant create pokemon - Check server logs`)
  }
}
