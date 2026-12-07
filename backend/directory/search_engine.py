import math
import re
from django.db.models import Avg, Count, Q
from .models import Area, Category, Listing, Product

# Bilingual (Bangla Unicode & Banglish) to English canonical concept map
BILINGUAL_SYNONYMS = {
    # Products & Categories
    "ফার্নিচার": ["furniture", "sofa", "bed", "interior"],
    "আসবাবপত্র": ["furniture", "interior"],
    "সোফা": ["sofa", "furniture"],
    "খাট": ["bed", "furniture"],
    "ইলেকট্রনিক্স": ["electronics", "electrical", "tv", "fridge"],
    "ইলেকট্রিক্যাল": ["electrical", "electronics", "wire", "switch"],
    "মোবাইল": ["mobile", "smartphone", "phone", "accessories"],
    "ফোন": ["mobile", "phone"],
    "কম্পিউটার": ["computer", "laptop", "it", "pc"],
    "ল্যাপটপ": ["laptop", "computer", "it"],
    "কাপড়": ["clothing", "fashion", "fabric", "garments", "clothes"],
    "পোশাক": ["clothing", "fashion", "garments"],
    "পাইকারি": ["wholesale"],
    "পাইকারী": ["wholesale"],
    "খুচরা": ["retail"],
    "জুতা": ["shoes", "footwear"],
    "চপ্পল": ["shoes", "footwear"],
    "বাজার": ["market", "grocery", "wholesale"],
    "মুদি": ["grocery", "supermarket"],
    "কাঁচাবাজার": ["grocery", "vegetable", "wholesale"],
    "খাবার": ["restaurant", "food", "biryani", "kacchi"],
    "রেস্টুরেন্ট": ["restaurant", "food", "dining"],
    "বিরিয়ানি": ["biryani", "restaurant", "food"],
    "কাচ্চি": ["kacchi", "biryani", "restaurant", "food"],
    "টাইলস": ["tiles", "sanitary", "hardware", "construction"],
    "স্যানিটারি": ["sanitary", "tiles", "hardware", "plumbing"],
    "হার্ডওয়্যার": ["hardware", "tools", "sanitary"],
    "নির্মাণ": ["construction", "cement", "rod", "bricks"],
    "রড": ["rod", "steel", "construction"],
    "সিমেন্ট": ["cement", "construction"],
    "গাড়ি": ["automobile", "car", "spare parts"],
    "পার্টস": ["spare parts", "automobile"],
    "হাসপাতাল": ["hospital", "medical", "healthcare", "clinic"],
    "ডাক্তার": ["medical", "healthcare", "hospital", "clinic"],
    "ওষুধ": ["pharmacy", "medicine", "medical", "healthcare"],
    "ফার্মেসি": ["pharmacy", "medicine", "medical"],
    "ডায়াগনস্টিক": ["diagnostic", "medical", "healthcare"],
    "বই": ["books", "stationery", "nilkhet"],
    "খাতা": ["stationery", "books"],
    "গয়না": ["jewellery", "gold", "watches"],
    "সোনা": ["gold", "jewellery"],
    "ঘড়ি": ["watches", "jewellery"],
    "কসমেটিকস": ["cosmetics", "beauty"],
    "প্রসাধনী": ["cosmetics", "beauty"],
    "খেলাধুলা": ["sports", "fitness", "gym"],
    "জিম": ["fitness", "sports"],
    "শিল্প": ["industrial", "manufacturing", "machinery"],
    "মেশিন": ["machinery", "industrial"],
    "কোচিং": ["education", "training"],
    "শিক্ষা": ["education", "training"],
    # Areas in Bangla
    "গুলশান": ["gulshan"],
    "বনানী": ["banani"],
    "ধানমন্ডি": ["dhanmondi"],
    "উত্তরা": ["uttara"],
    "মিরপুর": ["mirpur"],
    "মোহাম্মদপুর": ["mohammadpur"],
    "মতিঝিল": ["motijheel"],
    "পল্টন": ["paltan"],
    "নিউ মার্কেট": ["new market"],
    "এলিফ্যান্ট রোড": ["elephant road"],
    "কারওয়ান বাজার": ["karwan bazar"],
    "কাওরান বাজার": ["karwan bazar"],
    "পুরান ঢাকা": ["old dhaka"],
    "বাড্ডা": ["badda"],
    "রামপুরা": ["rampura"],
    "বসুন্ধরা": ["bashundhara"],
    "তেজগাঁও": ["tejgaon"],
    "যাত্রাবাড়ী": ["jatrabari"],
    "ফার্মগেট": ["farmgate"],
    "কেরানীগঞ্জ": ["keraniganj"],
    "শাহবাগ": ["shahbagh"],
    # Banglish / Common Transliterations
    "paikari": ["wholesale"],
    "kapor": ["clothing", "fashion", "fabric", "garments"],
    "jama": ["clothing", "fashion"],
    "juta": ["shoes", "footwear"],
    "dokan": ["shop", "market"],
    "bazar": ["market"],
    "khabar": ["restaurant", "food"],
    "oshudh": ["pharmacy", "medicine", "medical"],
    "boi": ["books", "stationery"],
    "shona": ["gold", "jewellery"],
    "ghori": ["watches"],
    "kawran": ["karwan"],
    "puran": ["old dhaka"],
    "clothes": ["clothing", "fashion", "garments"],
    "cloth": ["clothing", "fabric", "garments"],
    "garment": ["clothing", "garments", "wholesale"],
    "garments": ["clothing", "garments", "wholesale"],
    "tile": ["tiles", "sanitary"],
    "sanitaryware": ["sanitary", "tiles"],
    "computer": ["computers", "laptop", "it"],
    "laptop": ["computers", "laptop", "it"],
    "pc": ["computers", "it"],
    "phone": ["mobile", "smartphone"],
    "smartphone": ["mobile", "smartphone"],
    "hospital": ["medical", "healthcare", "hospital"],
    "clinic": ["medical", "healthcare", "clinic"],
    "pharmacy": ["medical", "healthcare", "pharmacy"],
    "medicine": ["medical", "healthcare", "pharmacy"],
    "diagnostic": ["medical", "healthcare", "diagnostic"],
    "food": ["restaurants", "food"],
    "dining": ["restaurants", "food"],
    "biryani": ["restaurants", "food", "biryani"],
    "kacchi": ["restaurants", "food", "kacchi"],
}

STOP_WORDS = {
    "where", "can", "i", "buy", "find", "get", "best", "area", "areas", "for",
    "in", "dhaka", "the", "a", "an", "of", "to", "is", "are", "famous",
    "popular", "good", "cheap", "near", "nearby", "around", "shops", "shop",
    "store", "stores", "market", "markets", "place", "places", "which", "has",
    "have", "and", "or", "with", "me", "my", "bangladesh", "city",
    "কোথায়", "কিনতে", "পাব", "পাবো", "ভালো", "ঢাকায়", "ঢাকার", "কাছে", "জন্য", "কোন", "এলাকায়",
}


def haversine_km(lat1, lon1, lat2, lon2):
    r = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlon / 2) ** 2
    )
    return 2 * r * math.asin(math.sqrt(a))


def parse_smart_query(raw_query: str):
    cleaned = (raw_query or "").strip()
    lowered = cleaned.lower()

    # Expand multi-word Bangla/English phrases first
    expanded_terms = set()
    for phrase, targets in BILINGUAL_SYNONYMS.items():
        if " " in phrase and phrase in lowered:
            expanded_terms.update(targets)

    # Tokenize keeping English alphanumeric + Bangla Unicode range
    raw_tokens = re.findall(r"[a-z0-9]+|[\u0980-\u09FF]+", lowered)
    meaningful_tokens = []
    for tok in raw_tokens:
        if tok in BILINGUAL_SYNONYMS:
            expanded_terms.update(BILINGUAL_SYNONYMS[tok])
        if tok not in STOP_WORDS and len(tok) > 1:
            meaningful_tokens.append(tok)
            expanded_terms.add(tok)

    trade_type = None
    if "wholesale" in expanded_terms or "paikari" in raw_tokens or "পাইকারি" in lowered or "পাইকারী" in lowered:
        trade_type = "wholesale"
    elif "retail" in expanded_terms or "খুচরা" in lowered:
        trade_type = "retail"

    return {
        "raw_query": cleaned,
        "tokens": meaningful_tokens,
        "expanded_terms": sorted(expanded_terms),
        "trade_type": trade_type,
    }


def run_smart_search(raw_query: str, user_lat=None, user_lng=None):
    parsed = parse_smart_query(raw_query)
    terms = parsed["expanded_terms"]
    lowered_query = parsed["raw_query"].lower()

    if not lowered_query:
        return {
            "query": raw_query,
            "intent": parsed,
            "recommended_areas": [],
            "categories": [],
            "listings": [],
        }

    # 1. Detect matching areas
    all_areas = list(Area.objects.select_related("city").all())
    matched_areas = []
    area_scores = {}

    for area in all_areas:
        score = 0
        reasons = []
        area_name_l = area.name.lower()
        aliases_l = [a.lower() for a in (area.aliases or [])]
        famous_l = " ".join(area.famous_products or []).lower()
        landmarks_l = " ".join(area.landmarks or []).lower()
        overview_l = (area.overview or "").lower()

        if area_name_l in lowered_query or any(al in lowered_query for al in aliases_l):
            score += 50
            reasons.append(f"Matches area '{area.name}'")
        elif area.bangla_name and area.bangla_name in parsed["raw_query"]:
            score += 50
            reasons.append(f"Matches area '{area.name}'")

        for term in terms:
            if term == area_name_l or term in aliases_l:
                score += 35
            if term in famous_l:
                score += 18
                reasons.append(f"Famous for {term}")
            if term in landmarks_l:
                score += 12
            if term in overview_l:
                score += 6

        if score > 0:
            area_scores[area.id] = {"area": area, "score": score, "reasons": list(dict.fromkeys(reasons))[:3]}

    # 2. Detect matching categories
    all_categories = list(Category.objects.all())
    matched_category_ids = set()
    matched_categories = []
    for cat in all_categories:
        cat_score = 0
        cat_text = f"{cat.name} {cat.bangla_name} {cat.description} {' '.join(cat.keywords or [])}".lower()
        if cat.name.lower() in lowered_query:
            cat_score += 40
        for term in terms:
            if term in cat_text:
                cat_score += 15
        if cat_score > 0:
            matched_category_ids.add(cat.id)
            matched_categories.append((cat_score, cat))

    matched_categories.sort(key=lambda x: x[0], reverse=True)

    # 3. Detect matching products
    all_products = list(Product.objects.select_related("category").all())
    matched_product_ids = set()
    for prod in all_products:
        prod_text = f"{prod.name} {prod.bangla_name} {' '.join(prod.keywords or [])}".lower()
        if prod.name.lower() in lowered_query or any(t in prod_text for t in terms):
            matched_product_ids.add(prod.id)
            matched_category_ids.add(prod.category_id)

    # 4. Score approved listings
    listings_qs = (
        Listing.objects.filter(status="approved")
        .select_related("area", "category")
        .prefetch_related("products", "secondary_categories")
        .annotate(
            avg_rating=Avg("reviews__rating", filter=Q(reviews__is_approved=True)),
            review_count=Count("reviews", filter=Q(reviews__is_approved=True)),
        )
    )

    scored_listings = []
    area_listing_boost = {}

    for listing in listings_qs:
        score = 0
        match_reasons = []
        name_l = listing.name.lower()
        desc_l = listing.description.lower()
        tags_l = " ".join(listing.tags or []).lower()
        addr_l = listing.address.lower()
        prod_ids = {p.id for p in listing.products.all()}
        sec_cat_ids = {c.id for c in listing.secondary_categories.all()}

        if name_l in lowered_query or lowered_query in name_l:
            score += 60
            match_reasons.append("Exact market/place match")

        if listing.bangla_name and listing.bangla_name in parsed["raw_query"]:
            score += 60
            match_reasons.append("Bangla name match")

        # Direct area match
        explicit_area_match = listing.area_id in area_scores and area_scores[listing.area_id]["score"] >= 35
        if explicit_area_match:
            score += 30
            match_reasons.append(f"Located in {listing.area.name}")

        # Category & product match
        if listing.category_id in matched_category_ids:
            score += 25
            match_reasons.append(f"Category: {listing.category.name}")
        elif sec_cat_ids & matched_category_ids:
            score += 18
            match_reasons.append("Related category")

        if prod_ids & matched_product_ids:
            score += 30
            match_reasons.append("Sells matching products")

        # Trade type match (wholesale / retail)
        if parsed["trade_type"]:
            if listing.trade_type in (parsed["trade_type"], "both"):
                score += 20
                match_reasons.append(f"{parsed['trade_type'].title()} available")
            else:
                score -= 10

        # Term matches across name, tags, description, address
        for term in terms:
            if term in name_l:
                score += 22
            if term in tags_l:
                score += 18
            if term in desc_l:
                score += 8
            if term in addr_l:
                score += 10

        if score > 12:
            if listing.is_popular:
                score += 4
            if listing.is_featured:
                score += 3
            distance_km = None
            if user_lat is not None and user_lng is not None:
                distance_km = round(
                    haversine_km(user_lat, user_lng, listing.latitude, listing.longitude),
                    2,
                )
            scored_listings.append(
                {
                    "listing": listing,
                    "score": score,
                    "match_reasons": list(dict.fromkeys(match_reasons))[:3],
                    "distance_km": distance_km,
                }
            )
            area_listing_boost[listing.area_id] = area_listing_boost.get(listing.area_id, 0) + min(score, 30)

    # Combine area scores with listing boosts so product queries recommend the best Dhaka areas!
    for area_id, boost in area_listing_boost.items():
        if area_id in area_scores:
            area_scores[area_id]["score"] += boost
        else:
            area_obj = next((a for a in all_areas if a.id == area_id), None)
            if area_obj:
                area_scores[area_id] = {
                    "area": area_obj,
                    "score": boost,
                    "reasons": ["Top matching markets & shops in this area"],
                }

    ranked_areas = sorted(area_scores.values(), key=lambda x: x["score"], reverse=True)[:8]
    scored_listings.sort(key=lambda x: x["score"], reverse=True)

    return {
        "query": raw_query,
        "intent": parsed,
        "recommended_areas": ranked_areas,
        "categories": [c for _, c in matched_categories[:6]],
        "listings": scored_listings[:30],
    }

