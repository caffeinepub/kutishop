import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";

import Text "mo:core/Text";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";


actor {
  // Authentication and role-based access control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    id : Nat;
    username : Text;
    email : Text;
    passwordHash : Text;
    role : AccessControl.UserRole;
    createdAt : Time.Time;
  };

  type BlogPost = {
    id : Nat;
    title : Text;
    content : Text;
    author : Text;
    date : Time.Time;
    category : Category;
    imageUrl : Text;
    tags : [Text];
  };

  module BlogPost {
    public func compare(blogPost1 : BlogPost, blogPost2 : BlogPost) : Order.Order {
      Nat.compare(blogPost1.id, blogPost2.id);
    };
  };

  type Product = {
    id : Nat;
    name : Text;
    description : Text;
    price : Nat;
    category : Category;
    imageUrl : Text;
    badge : Badge;
  };

  module Product {
    public func compare(product1 : Product, product2 : Product) : Order.Order {
      Nat.compare(product1.id, product2.id);
    };
  };

  type Category = {
    #phoneAccessories;
    #laptops;
    #gadgets;
  };

  type Badge = {
    #new;
    #sale;
    #popular;
  };

  let blogPosts = Map.empty<Nat, BlogPost>();
  let products = Map.empty<Nat, Product>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let emailToUser = Map.empty<Text, Principal>();
  var nextId = 1;
  var nextUserId = 1;

  // ============ User Management Functions ============

  public shared ({ caller }) func registerUser(username : Text, email : Text, passwordHash : Text) : async Nat {
    // Check if email already exists
    switch (emailToUser.get(email)) {
      case (?_) { Runtime.trap("Email already registered") };
      case null {};
    };

    let userId = nextUserId;
    nextUserId += 1;

    let userProfile : UserProfile = {
      id = userId;
      username;
      email;
      passwordHash;
      role = #user;
      createdAt = Time.now();
    };

    userProfiles.add(caller, userProfile);
    emailToUser.add(email, caller);

    // Assign user role in access control
    AccessControl.assignRole(accessControlState, caller, caller, #user);

    userId;
  };

  public shared ({ caller }) func login(email : Text, passwordHash : Text) : async ?UserProfile {
    switch (emailToUser.get(email)) {
      case null { null };
      case (?userPrincipal) {
        switch (userProfiles.get(userPrincipal)) {
          case null { null };
          case (?profile) {
            if (profile.passwordHash == passwordHash) {
              ?profile;
            } else {
              null;
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(username : Text, email : Text, passwordHash : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    switch (userProfiles.get(caller)) {
      case null { Runtime.trap("User profile not found") };
      case (?existingProfile) {
        // If email is changing, update the email mapping
        if (existingProfile.email != email) {
          emailToUser.remove(existingProfile.email);
          // Check if new email already exists
          switch (emailToUser.get(email)) {
            case (?_) { Runtime.trap("Email already in use") };
            case null { emailToUser.add(email, caller) };
          };
        };

        let updatedProfile : UserProfile = {
          id = existingProfile.id;
          username;
          email;
          passwordHash;
          role = existingProfile.role;
          createdAt = existingProfile.createdAt;
        };
        userProfiles.add(caller, updatedProfile);
      };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func promoteToAdmin(user : Principal) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can promote users");
    };

    switch (userProfiles.get(user)) {
      case null { Runtime.trap("User not found") };
      case (?existingProfile) {
        let updatedProfile : UserProfile = {
          id = existingProfile.id;
          username = existingProfile.username;
          email = existingProfile.email;
          passwordHash = existingProfile.passwordHash;
          role = #admin;
          createdAt = existingProfile.createdAt;
        };
        userProfiles.add(user, updatedProfile);
        AccessControl.assignRole(accessControlState, caller, user, #admin);
      };
    };
  };

  // ============ Blog Post Functions ============

  public shared ({ caller }) func createBlogPost(title : Text, content : Text, author : Text, category : Category, imageUrl : Text, tags : [Text]) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create blog posts");
    };

    let blogPost : BlogPost = {
      id = nextId;
      title;
      content;
      author;
      date = Time.now();
      category;
      imageUrl;
      tags;
    };
    blogPosts.add(nextId, blogPost);
    nextId += 1;
    blogPost.id;
  };

  public shared ({ caller }) func updateBlogPost(id : Nat, title : Text, content : Text, author : Text, category : Category, imageUrl : Text, tags : [Text]) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update blog posts");
    };

    switch (blogPosts.get(id)) {
      case (null) { Runtime.trap("Blog post not found") };
      case (?existingPost) {
        let updatedPost : BlogPost = {
          id = existingPost.id;
          title;
          content;
          author;
          date = existingPost.date;
          category;
          imageUrl;
          tags;
        };
        blogPosts.add(id, updatedPost);
      };
    };
  };

  public shared ({ caller }) func deleteBlogPost(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete blog posts");
    };

    if (not blogPosts.containsKey(id)) {
      Runtime.trap("Blog post not found");
    };
    blogPosts.remove(id);
  };

  public query ({ caller }) func getAllBlogPosts() : async [BlogPost] {
    blogPosts.values().toArray().sort();
  };

  public query ({ caller }) func getBlogPostsByCategory(category : Category) : async [BlogPost] {
    blogPosts.values().toArray().filter(func(post) { post.category == category });
  };

  // ============ Product Functions ============

  public shared ({ caller }) func createProduct(name : Text, description : Text, price : Nat, category : Category, imageUrl : Text, badge : Badge) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };

    let product : Product = {
      id = nextId;
      name;
      description;
      price;
      category;
      imageUrl;
      badge;
    };
    products.add(nextId, product);
    nextId += 1;
    product.id;
  };

  public shared ({ caller }) func updateProduct(id : Nat, name : Text, description : Text, price : Nat, category : Category, imageUrl : Text, badge : Badge) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existingProduct) {
        let updatedProduct : Product = {
          id = existingProduct.id;
          name;
          description;
          price;
          category;
          imageUrl;
          badge;
        };
        products.add(id, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };

    if (not products.containsKey(id)) {
      Runtime.trap("Product not found");
    };
    products.remove(id);
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public query ({ caller }) func getProductsByCategory(category : Category) : async [Product] {
    products.values().toArray().filter(func(product) { product.category == category });
  };
};
