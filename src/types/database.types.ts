export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.1'
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          address: string
          city: string
          created_at: string
          email: string
          first_name: string
          id: number
          last_name: string
          phone: string
          state: string
          updated_at: string
          user_id: string
          zip: string
        }
        ComputedFields: never
        Insert: {
          address: string
          city: string
          created_at?: string
          email: string
          first_name: string
          id?: number
          last_name: string
          phone: string
          state: string
          updated_at?: string
          user_id: string
          zip: string
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          email?: string
          first_name?: string
          id?: number
          last_name?: string
          phone?: string
          state?: string
          updated_at?: string
          user_id?: string
          zip?: string
        }
        Relationships: [
          {
            foreignKeyName: 'addresses_user_id_fkey'
            columns: ['user_id']
            isOneToOne: true
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      categories: {
        Row: {
          color: string | null
          created_at: string
          icon_url: string | null
          id: number
          name: string
          published_at: string | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          icon_url?: string | null
          id?: number
          name: string
          published_at?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          icon_url?: string | null
          id?: number
          name?: string
          published_at?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          id: number
          image_url: string | null
          order_id: number
          price: number
          product_id: number | null
          product_name: string
          quantity: number
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          image_url?: string | null
          order_id: number
          price: number
          product_id?: number | null
          product_name: string
          quantity: number
          slug?: string | null
        }
        Update: {
          created_at?: string
          id?: number
          image_url?: string | null
          order_id?: number
          price?: number
          product_id?: number | null
          product_name?: string
          quantity?: number
          slug?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'order_items_order_id_fkey'
            columns: ['order_id']
            isOneToOne: false
            referencedRelation: 'orders'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'order_items_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
        ]
      }
      orders: {
        Row: {
          address: string
          checkout_mode: string
          city: string
          created_at: string
          email: string
          first_name: string
          id: number
          last_name: string
          order_status: string
          payment_method: string | null
          payment_status: string
          phone: string
          state: string
          total_order_amount: number
          updated_at: string
          user_id: string
          zip: string
        }
        ComputedFields: never
        Insert: {
          address: string
          checkout_mode?: string
          city: string
          created_at?: string
          email: string
          first_name: string
          id?: number
          last_name: string
          order_status?: string
          payment_method?: string | null
          payment_status?: string
          phone: string
          state: string
          total_order_amount: number
          updated_at?: string
          user_id: string
          zip: string
        }
        Update: {
          address?: string
          checkout_mode?: string
          city?: string
          created_at?: string
          email?: string
          first_name?: string
          id?: number
          last_name?: string
          order_status?: string
          payment_method?: string | null
          payment_status?: string
          phone?: string
          state?: string
          total_order_amount?: number
          updated_at?: string
          user_id?: string
          zip?: string
        }
        Relationships: [
          {
            foreignKeyName: 'orders_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      payments: {
        Row: {
          created_at: string
          id: number
          order_id: number
          provider: string
          raw_status: string | null
          redirect_url: string | null
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          order_id: number
          provider?: string
          raw_status?: string | null
          redirect_url?: string | null
          token: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: number
          order_id?: number
          provider?: string
          raw_status?: string | null
          redirect_url?: string | null
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'payments_order_id_fkey'
            columns: ['order_id']
            isOneToOne: true
            referencedRelation: 'orders'
            referencedColumns: ['id']
          },
        ]
      }
      product_categories: {
        Row: {
          category_id: number
          product_id: number
        }
        ComputedFields: never
        Insert: {
          category_id: number
          product_id: number
        }
        Update: {
          category_id?: number
          product_id?: number
        }
        Relationships: [
          {
            foreignKeyName: 'product_categories_category_id_fkey'
            columns: ['category_id']
            isOneToOne: false
            referencedRelation: 'categories'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'product_categories_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
        ]
      }
      products: {
        Row: {
          additional_description: NonNullable<Json>
          average_rating: number
          color: string | null
          created_at: string
          description: string | null
          id: number
          image_urls: NonNullable<Json>
          item_quantity_type: string | null
          mrp: number
          name: string
          published_at: string | null
          selling_price: number
          sku: string | null
          slug: string
          total_selling: number
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additional_description?: NonNullable<Json>
          average_rating?: number
          color?: string | null
          created_at?: string
          description?: string | null
          id?: number
          image_urls?: NonNullable<Json>
          item_quantity_type?: string | null
          mrp: number
          name: string
          published_at?: string | null
          selling_price: number
          sku?: string | null
          slug: string
          total_selling?: number
          type?: string
          updated_at?: string
        }
        Update: {
          additional_description?: NonNullable<Json>
          average_rating?: number
          color?: string | null
          created_at?: string
          description?: string | null
          id?: number
          image_urls?: NonNullable<Json>
          item_quantity_type?: string | null
          mrp?: number
          name?: string
          published_at?: string | null
          selling_price?: number
          sku?: string | null
          slug?: string
          total_selling?: number
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          phone: string | null
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name: string
          id: string
          phone?: string | null
          updated_at?: string
          username: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      ratings: {
        Row: {
          comment: string | null
          created_at: string
          id: number
          product_id: number
          updated_at: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: number
          product_id: number
          updated_at?: string
          user_id: string
          value: number
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: number
          product_id?: number
          updated_at?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: 'ratings_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'ratings_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      saves: {
        Row: {
          created_at: string
          id: number
          product_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          product_id: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: number
          product_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'saves_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'saves_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      sliders: {
        Row: {
          campaign_name: string
          created_at: string
          description: string | null
          id: number
          image_url: string | null
          published_at: string | null
          type: string
          updated_at: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_name: string
          created_at?: string
          description?: string | null
          id?: number
          image_url?: string | null
          published_at?: string | null
          type?: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          campaign_name?: string
          created_at?: string
          description?: string | null
          id?: number
          image_url?: string | null
          published_at?: string | null
          type?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      user_carts: {
        Row: {
          amount: number
          created_at: string
          id: number
          product_id: number
          quantity: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: number
          product_id: number
          quantity: number
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: number
          product_id?: number
          quantity?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'user_carts_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'user_carts_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
