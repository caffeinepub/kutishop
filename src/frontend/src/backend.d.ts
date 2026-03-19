import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BlogPost {
    id: bigint;
    title: string;
    content: string;
    date: Time;
    tags: Array<string>;
    author: string;
    imageUrl: string;
    category: Category;
}
export interface UserProfile {
    id: bigint;
    username: string;
    createdAt: Time;
    role: UserRole;
    email: string;
    passwordHash: string;
}
export interface Product {
    id: bigint;
    name: string;
    description: string;
    imageUrl: string;
    category: Category;
    badge: Badge;
    price: bigint;
}
export type Time = bigint;
export enum Badge {
    new_ = "new",
    sale = "sale",
    popular = "popular"
}
export enum Category {
    phoneAccessories = "phoneAccessories",
    laptops = "laptops",
    gadgets = "gadgets"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBlogPost(title: string, content: string, author: string, category: Category, imageUrl: string, tags: Array<string>): Promise<bigint>;
    createProduct(name: string, description: string, price: bigint, category: Category, imageUrl: string, badge: Badge): Promise<bigint>;
    deleteBlogPost(id: bigint): Promise<void>;
    deleteProduct(id: bigint): Promise<void>;
    getAllBlogPosts(): Promise<Array<BlogPost>>;
    getAllProducts(): Promise<Array<Product>>;
    getBlogPostsByCategory(category: Category): Promise<Array<BlogPost>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getProductsByCategory(category: Category): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    login(email: string, passwordHash: string): Promise<UserProfile | null>;
    promoteToAdmin(user: Principal): Promise<void>;
    registerUser(username: string, email: string, passwordHash: string): Promise<bigint>;
    saveCallerUserProfile(username: string, email: string, passwordHash: string): Promise<void>;
    updateBlogPost(id: bigint, title: string, content: string, author: string, category: Category, imageUrl: string, tags: Array<string>): Promise<void>;
    updateProduct(id: bigint, name: string, description: string, price: bigint, category: Category, imageUrl: string, badge: Badge): Promise<void>;
}
