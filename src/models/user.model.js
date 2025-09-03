import mongoose from 'mongoose';
const { Schema } = mongoose;

const UserSchema = new Schema(
  {
    first_name: { type: String, required: true, trim: true },
    last_name:  { type: String, required: true, trim: true },
    email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
    age:        { type: Number, min: 0 },
    password:   { type: String, required: true }, // guardada en hash
    cart:       { type: Schema.Types.ObjectId, ref: 'Carts' },
    role:       { type: String, enum: ['user', 'admin'], default: 'user' }
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      }
    }
  }
);

export const User = mongoose.model('User', UserSchema);
